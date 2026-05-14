terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.23"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# VPC Module
module "vpc" {
  source = "./modules/vpc"
  
  vpc_cidr           = var.vpc_cidr
  environment        = var.environment
  availability_zones = var.availability_zones
}

# EKS Cluster Module
module "eks" {
  source = "./modules/eks"
  
  cluster_name    = "rental-platform-${var.environment}"
  cluster_version = "1.27"
  vpc_id          = module.vpc.vpc_id
  subnet_ids      = module.vpc.private_subnet_ids
  
  node_groups = {
    main = {
      desired_capacity = 3
      max_capacity     = 20
      min_capacity     = 3
      instance_types   = ["t3.medium", "t3.large"]
    }
  }
}

# RDS PostgreSQL with PostGIS
module "rds" {
  source = "./modules/rds"
  
  identifier     = "rental-platform-${var.environment}"
  engine         = "postgres"
  engine_version = "15.3"
  instance_class = "db.t3.medium"
  
  database_name = "rental_platform"
  username      = var.db_username
  password      = var.db_password
  
  vpc_security_group_ids = [module.vpc.database_security_group_id]
  subnet_ids             = module.vpc.private_subnet_ids
  
  backup_retention_period = 7
  backup_window          = "03:00-04:00"
  maintenance_window     = "sun:04:00-sun:05:00"
  
  storage_encrypted = true
  storage_type      = "gp3"
  allocated_storage = 100
  
  multi_az = true
}

# Elasticache Redis
module "redis" {
  source = "./modules/redis"
  
  cluster_id        = "rental-platform-${var.environment}"
  engine            = "redis"
  engine_version    = "7.0"
  node_type         = "cache.t3.micro"
  num_cache_nodes   = var.environment == "production" ? 2 : 1
  
  subnet_ids        = module.vpc.private_subnet_ids
  security_group_ids = [module.vpc.redis_security_group_id]
  
  parameter_group_name = "default.redis7"
  port                = 6379
  
  tags = {
    Environment = var.environment
  }
}

# Elasticsearch Service
resource "aws_elasticsearch_domain" "search" {
  domain_name           = "rental-platform-${var.environment}"
  elasticsearch_version = "8.9"
  
  cluster_config {
    instance_type  = "t3.small.elasticsearch"
    instance_count = var.environment == "production" ? 3 : 1
  }
  
  ebs_options {
    ebs_enabled = true
    volume_size = 100
    volume_type = "gp3"
  }
  
  vpc_options {
    subnet_ids         = module.vpc.private_subnet_ids
    security_group_ids = [module.vpc.elasticsearch_security_group_id]
  }
  
  encrypt_at_rest {
    enabled = true
  }
  
  node_to_node_encryption {
    enabled = true
  }
  
  domain_endpoint_options {
    enforce_https       = true
    tls_security_policy = "Policy-Min-TLS-1-2-2019-07"
  }
  
  tags = {
    Environment = var.environment
  }
}

# S3 Bucket for Images
resource "aws_s3_bucket" "images" {
  bucket = "rental-platform-images-${var.environment}"
  
  tags = {
    Environment = var.environment
  }
}

resource "aws_s3_bucket_public_access_block" "images" {
  bucket = aws_s3_bucket.images.id
  
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_lifecycle_configuration" "images" {
  bucket = aws_s3_bucket.images.id
  
  rule {
    id     = "expire-old-images"
    status = "Enabled"
    
    expiration {
      days = 90
    }
  }
}

# CloudFront CDN (ASR DE-01)
resource "aws_cloudfront_distribution" "cdn" {
  origin {
    domain_name = aws_s3_bucket.images.bucket_regional_domain_name
    origin_id   = "S3-Images"
    
    s3_origin_config {
      origin_access_identity = aws_cloudfront_origin_access_identity.images.cloudfront_access_identity_path
    }
  }
  
  origin {
    domain_name = var.domain_name
    origin_id   = "Application"
    
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }
  
  enabled             = true
  is_ipv6_enabled     = true
  default_root_object = "index.html"
  
  aliases = [var.domain_name]
  
  default_cache_behavior {
    allowed_methods  = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "Application"
    
    forwarded_values {
      query_string = true
      cookies {
        forward = "none"
      }
    }
    
    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 3600
    max_ttl                = 86400
    compress               = true
  }
  
  ordered_cache_behavior {
    path_pattern     = "/images/*"
    allowed_methods  = ["GET", "HEAD"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "S3-Images"
    
    forwarded_values {
      query_string = false
      cookies {
        forward = "none"
      }
    }
    
    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 86400
    default_ttl            = 2592000
    max_ttl                = 31536000
    compress               = true
  }
  
  price_class = "PriceClass_100"
  
  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
  
  viewer_certificate {
    acm_certificate_arn = var.acm_certificate_arn
    ssl_support_method  = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }
  
  tags = {
    Environment = var.environment
  }
}

resource "aws_cloudfront_origin_access_identity" "images" {
  comment = "Access identity for rental platform images"
}

# Outputs
output "rds_endpoint" {
  value     = module.rds.endpoint
  sensitive = true
}

output "redis_endpoint" {
  value     = module.redis.endpoint
  sensitive = true
}

output "elasticsearch_endpoint" {
  value = aws_elasticsearch_domain.search.endpoint
}

output "cloudfront_domain" {
  value = aws_cloudfront_distribution.cdn.domain_name
}