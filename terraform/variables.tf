variable "aws_region" {
  description = "AWS region where the EduTrack Pro infrastructure is deployed."
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Short project name used for resource naming."
  type        = string
  default     = "edutrack"
}

variable "app_port" {
  description = "Private Node.js application port used between the ALB and EC2."
  type        = number
  default     = 3000
}

variable "app_repository_url" {
  description = "Public GitHub repository URL for the original EduTrack Pro web application."
  type        = string
  default     = "https://github.com/haominglaw/edutrack_pro.git"
}

variable "acm_certificate_arn" {
  description = "ACM certificate ARN for the HTTPS listener. Leave blank until a validated certificate is available."
  type        = string
  default     = ""
}

variable "db_username" {
  description = "RDS administrator username."
  type        = string
  default     = "admin"
}

variable "db_password" {
  description = "RDS administrator password. For real deployment, pass this with TF_VAR_db_password or a tfvars file."
  type        = string
  sensitive   = true
  default     = "SecurePassword123!"
}

variable "enable_iam_resources" {
  description = "Set true only if your AWS account allows iam:CreateRole. AWS Learner Lab usually blocks this."
  type        = bool
  default     = false
}

variable "enable_s3_resources" {
  description = "Set true only if your AWS account allows full S3 bucket reads. Some AWS Learner Lab policies explicitly deny this."
  type        = bool
  default     = false
}
