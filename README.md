# Run Kubernetes


## Build docker images

```bash
# Switch to minikube's Docker daemon
eval $(minikube docker-env)

# Rebuild images in minikube's environment
docker build -t todo-api:latest ./todo-api
docker build -t todo-frontend:latest ./todo-frontend

# Verify images are in minikube
docker images | grep todo
```

## Clearn up
```bash
kubectl delete deployment todo-frontend-deployment todo-api-deployment
kubectl delete service todo-frontend-service  
```

## Build Pods
```bash
kubectl apply -f ./todo-api/deployment.yaml 
kubectl apply -f ./todo-frontend/deployment.yaml
```

## Service details
```bash 
kubectl get services -o wide
```

## Open app
```bash
minikube service todo-frontend-service
```
