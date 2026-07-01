# Part D Screenshot Checklist

Use these screenshots as proof for the assignment after `terraform apply`.

## 1. Secure IAM role and least-privilege policy

If your AWS Learner Lab blocks `iam:CreateRole`, screenshot the Terraform code in `iam.tf` and screenshot the AWS error showing `iam:CreateRole` is denied by the lab policy. Explain that the lab sandbox does not allow custom IAM role creation.

- Open AWS IAM.
- Screenshot role `edutrack-ec2-app-role`.
- Screenshot policy `edutrack-ec2-s3-read-only`.
- The policy should show only `s3:GetObject` and `s3:ListBucket` on the EduTrack S3 bucket.

## 2. Encrypted RDS storage

- Open AWS RDS.
- Select `EduTrack-Encrypted-Private-RDS`.
- Screenshot the configuration showing:
  - Storage encrypted: enabled
  - Publicly accessible: no
  - VPC security group: `edutrack-db-sg`

## 3. Encrypted S3 storage

If your AWS Learner Lab blocks Terraform from reading S3 object-lock configuration, screenshot the Terraform code in `storage.tf` and screenshot the AWS error showing the lab policy deny. If the bucket was created before the deny, also screenshot its encryption settings from the S3 console.

- Open AWS S3.
- Select the bucket starting with `edutrack-secure-storage-`.
- Screenshot:
  - Default encryption enabled
  - Block all public access enabled

## 4. Security group restriction

- Open EC2 security groups.
- Screenshot `edutrack-alb-sg` inbound rules:
  - HTTP 80 from `0.0.0.0/0`
  - HTTPS 443 from `0.0.0.0/0`
- Screenshot `edutrack-app-sg` inbound rules:
  - Port 3000 only from `edutrack-alb-sg`
- Screenshot `edutrack-db-sg` inbound rules:
  - Port 3306 only from `edutrack-app-sg`

## 5. Private EC2 subnet proof

- Open EC2 instances.
- Select `EduTrack-Private-Web-Server`.
- Screenshot:
  - Public IPv4 address: blank
  - Subnet: private subnet
  - Security group: `edutrack-app-sg`

## 6. HTTPS SSL/TLS proof

- Create or validate an ACM certificate in the same region as the ALB.
- Set `acm_certificate_arn` in Terraform.
- Run `terraform apply`.
- Screenshot the ALB listener page showing HTTPS:443.
- Screenshot browser address bar using `https://...` with a valid certificate.

## Important note

The NAT Gateway lets the private EC2 instance download Node.js packages while still blocking public inbound access. NAT Gateway may create AWS charges, so destroy the stack after screenshots if this is only for the assignment.
