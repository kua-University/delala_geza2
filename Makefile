.PHONY: help dev build test deploy clean

help:
	@echo "Available commands:"
	@echo "  make dev     - Start development environment"
	@echo "  make build   - Build Docker images"
	@echo "  make test    - Run tests"
	@echo "  make deploy  - Deploy to production"
	@echo "  make clean   - Clean up containers and volumes"

dev:
	docker-compose up -d
	cd backend && npm run dev
	cd frontend && npm start

build:
	docker build -t rental-backend:latest ./backend
	docker build -t rental-frontend:latest ./frontend

test:
	cd backend && npm test
	cd frontend && npm test -- --watchAll=false
	k6 run tests/load/search-test.js

deploy:
	./scripts/deploy.sh

clean:
	docker-compose down -v
	docker system prune -f

migrate:
	docker exec rental-backend npm run migrate

seed:
	docker exec rental-backend npm run seed

logs:
	docker-compose logs -f

backup:
	./scripts/backup-database.sh

monitoring:
	@echo "Grafana: http://localhost:3001 (admin/$$GRAFANA_PASSWORD)"
	@echo "Kibana: http://localhost:5601"
	@echo "Prometheus: http://localhost:9090"