package com.devsentry.review.service;

public record ReviewContext(String owner, String repoName, int prNumber, String prTitle) {
}
