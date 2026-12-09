resource "aws_elasticache_subnet_group" "redis_subnet" {
  name       = var.subnet_group_name
  subnet_ids = var.subnet_ids
}

resource "aws_security_group" "redis_sg" {
  name        = var.security_group_name
  description = "Security group for Elasticache Redis"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 6379
    to_port     = 6379
    protocol    = "tcp"
    cidr_blocks = var.allowed_cidrs
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_elasticache_replication_group" "redis" {
  replication_group_id          = var.replication_group_id
  description                   = var.description
  engine                        = "redis"
  node_type                     = var.node_type
  number_cache_clusters         = var.cluster_size
  subnet_group_name             = aws_elasticache_subnet_group.redis_subnet.name
  security_group_ids            = [aws_security_group.redis_sg.id]
  automatic_failover_enabled    = true
  at_rest_encryption_enabled    = true
  transit_encryption_enabled    = true
}

variable "subnet_group_name" { type = string }
variable "subnet_ids" { type = list(string) }
variable "vpc_id" { type = string }
variable "allowed_cidrs" { type = list(string) }
variable "security_group_name" { type = string }
variable "replication_group_id" { type = string }
variable "description" { type = string }
variable "node_type" { type = string }
variable "cluster_size" { type = number }
