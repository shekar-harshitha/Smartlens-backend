pipeline {
    agent any
    environment {
        ECR_REPO    = "${env.ENV}-${env.TEAM}-smartlens-psql-backend"
        IMAGE_TAG   = "${env.BUILD_NUMBER}"
    }
    stages {

        stage('Build') {
            steps {
                sh 'ECR=$(aws ecr get-login --no-include-email --region $AWS_REGION) && $ECR'
                sh 'docker build -t $AWS_ACCOUNT.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPO:$IMAGE_TAG .'
                sh 'docker push $AWS_ACCOUNT.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPO:$IMAGE_TAG'
            }
        }
        stage('Deploy') {
            steps {
            	echo "Deploying"
				sh "sed -i 's@<ACCOUNT>@$AWS_ACCOUNT@g' kubernetes_scripts/deployment.yaml"
				sh "sed -i 's@<REGION>@$AWS_REGION@g' kubernetes_scripts/deployment.yaml"
				sh "sed -i 's@<REPO>@$ECR_REPO@g' kubernetes_scripts/deployment.yaml"
				sh "sed -i 's@<TAG>@$IMAGE_TAG@g' kubernetes_scripts/deployment.yaml"
                sh "sed -i 's@<ENV>@$ENV@g' kubernetes_scripts/deployment.yaml"
                sh 'kubectl apply -f kubernetes_scripts/ -n $ENV'
				//sh 'kubectl delete -f kubernetes_scripts/deployment.yaml -n $ENV'
                //sleep time: 45, unit: 'SECONDS'
                //sh 'kubectl apply -f kubernetes_scripts/deployment.yaml -n $ENV'
            }
        }        
    }
}
