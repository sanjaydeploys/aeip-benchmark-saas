resource "aws_rds_cluster" "aurora" {
  engine               = "aurora-mysql"
  engine_mode          = "serverless"
  engine_version       = "8.0"
  database_name        = var.database_name
  master_username      = var.master_username
  master_password      = var.master_password
  backup_retention_period = 7
  scaling_configuration {
    auto_pause               = true
    min_capacity             = 0.5
    max_capacity             = 64
    seconds_until_auto_pause = 300
  }
  storage_encrypted = true
  kms_key_id        = var.kms_key_id
  skip_final_snapshot = true
}

resource "aws_rds_cluster_instance" "aurora_instance" {
  count              = var.instance_count
  identifier         = "${aws_rds_cluster.aurora.id}-${count.index}"
  cluster_identifier = aws_rds_cluster.aurora.id
  instance_class     = var.instance_class
  engine             = aws_rds_cluster.aurora.engine
  engine_version     = aws_rds_cluster.aurora.engine_version
}

resource "aws_secretsmanager_secret" "db_credentials" {
  name = var.secret_name
}

resource "aws_secretsmanager_secret_version" "db_credentials_version" {
  secret_id = aws_secretsmanager_secret.db_credentials.id
  secret_string = jsonencode({
    username = var.master_username
    password = var.master_password
  })
}

variable "database_name" { type = string }
variable "master_username" { type = string }
variable "master_password" { type = string }
variable "kms_key_id" { type = string }
variable "instance_count" { type = number; default = 1 }
variable "instance_class" { type = string; default = "db.serverless"
}
variable "secret_name" { type = string }
