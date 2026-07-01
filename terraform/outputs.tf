output "alb_dns_name" {
  description = "Public DNS name of the Application Load Balancer."
  value       = aws_lb.app_alb.dns_name
}

output "website_http_url" {
  description = "HTTP URL for temporary testing before ACM HTTPS is configured."
  value       = "http://${aws_lb.app_alb.dns_name}"
}

output "website_https_url" {
  description = "HTTPS URL after acm_certificate_arn is supplied."
  value       = var.acm_certificate_arn == "" ? "Add acm_certificate_arn to enable HTTPS" : "https://${aws_lb.app_alb.dns_name}"
}

output "rds_endpoint" {
  description = "Private RDS endpoint used by the application."
  value       = aws_db_instance.edutrack_rds.endpoint
  sensitive   = true
}

output "encrypted_s3_bucket_name" {
  description = "Encrypted private S3 bucket name."
  value       = var.enable_s3_resources ? aws_s3_bucket.app_bucket[0].bucket : "S3 disabled because AWS Learner Lab denies required S3 permissions"
}

output "ec2_iam_role_name" {
  description = "Least-privilege IAM role attached to the EC2 instance."
  value       = var.enable_iam_resources ? aws_iam_role.ec2_app_role[0].name : "IAM role creation disabled because AWS Learner Lab denies iam:CreateRole"
}
