import RepositorySelector from '../RepositorySelector';

export default function RepositorySelectorExample() {
  const mockRepos = [
    { owner: "acme-corp", name: "web-app" },
    { owner: "acme-corp", name: "mobile-app" },
    { owner: "acme-corp", name: "api-service" },
  ];

  return (
    <div className="p-6">
      <RepositorySelector repositories={mockRepos} />
    </div>
  );
}
