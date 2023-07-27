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
        // stage('Code Quality Check via SonarQube') {
        //    steps {
        //       script {
        //        def scannerHome = tool 'SonarScanner';
        //        withSonarQubeEnv('SonarCloud') { 
        //           sh """${scannerHome}/bin/sonar-scanner \
        //           -Dsonar.host.url=${env.HOST_URL_SONAR} \
        //           -Dsonar.login=${env.SONAR_TOKEN_SMARTLENS_BACKEND} \
        //           -Dsonar.organization=${env.ORGANIZATION} \
        //           -Dsonar.projectVersion=${env.BUILD_NUMBER} \
        //           -Dsonar.projectKey=${env.PROJECT_KEY_SMARTLENS_BACKEND} \
        //           -Dsonar.projectName=${env.PROJECT_NAME_SMARTLENS_BACKEND} \
        //           -Dsonar.sources=. """
        //            }
        //        }
        //    }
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

        stage('Update ApiGateway') {
            steps {
            	echo "Deploying"
                script {
                    if (env.ENV == 'test1') {
                        echo 'test1'
                        sh "aws apigateway --region us-east-1 put-rest-api --rest-api-id qkq8gmvvlj --mode overwrite --body 'file://./apigateway/OpenAPI3-test1.json'"
                        sh "aws apigateway --region us-east-1 create-deployment --rest-api-id qkq8gmvvlj --stage-name test1"
                    }else if (env.ENV == 'demo5') {
                        echo 'demo5'
                        sh "aws apigateway --region us-east-1 put-rest-api --rest-api-id f39wynq2ub --mode overwrite --body 'file://./apigateway/OpenAPI3-demo5.json'"
                        sh "aws apigateway --region us-east-1 create-deployment --rest-api-id f39wynq2ub --stage-name demo5"
                    }else if (env.ENV == 'prod') {
                        echo 'prod'
                        sh "aws apigateway --region us-east-1 put-rest-api --rest-api-id b5fc8zzbo0 --mode overwrite --body 'file://./apigateway/OpenAPI3-prod.json'"
                        sh "aws apigateway --region us-east-1 create-deployment --rest-api-id b5fc8zzbo0 --stage-name prod"
                    } else {
                        echo 'uat not found '
                        exit(1);
                    }
                }
            }
       }        
    }
}
