const { Octokit } = require('@octokit/rest');

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN
});

async function createRepo() {
  try {
    const response = await octokit.repos.createInOrg({
      org: 'RajivOrg',
      name: 'github-pr-analytics',
      description: 'GitHub PR Analytics Dashboard for development managers to track team performance metrics',
      private: false,
      auto_init: false
    });
    
    console.log('Repository created successfully!');
    console.log('Clone URL:', response.data.clone_url);
    console.log('SSH URL:', response.data.ssh_url);
    console.log('HTTPS URL:', response.data.html_url);
  } catch (error) {
    if (error.status === 422) {
      console.log('Repository already exists. Continuing with existing repo.');
      console.log('HTTPS URL: https://github.com/RajivOrg/github-pr-analytics');
    } else {
      console.error('Error creating repository:', error.message);
      process.exit(1);
    }
  }
}

createRepo();
