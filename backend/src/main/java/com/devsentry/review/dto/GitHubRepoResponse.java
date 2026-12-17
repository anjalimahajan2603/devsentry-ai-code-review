package com.devsentry.review.dto;

import com.devsentry.review.github.GitHubRepo;

public record GitHubRepoResponse(
        Long id,
        String name,
        String owner,
        String fullName,
        String description,
        boolean privateRepository,
        String defaultBranch,
        String htmlUrl,
        boolean connected
) {
    public static GitHubRepoResponse from(GitHubRepo repo, boolean connected) {
        return new GitHubRepoResponse(
                repo.id(),
                repo.name(),
                repo.owner() != null ? repo.owner().login() : null,
                repo.fullName(),
                repo.description(),
                repo.privateRepository(),
                repo.defaultBranch(),
                repo.htmlUrl(),
                connected);
    }
}
