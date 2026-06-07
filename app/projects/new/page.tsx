import { ProjectForm } from "@/components/project-form";
import { PageHeader, Section } from "@/components/ui";

export default function NewProjectPage() {
  return (
    <div>
      <PageHeader
        title="Create project"
        description="Add the admin dashboard or internal tool URL that WebMCP should observe."
      />
      <div className="max-w-3xl px-6 py-6">
        <Section title="Website connection">
          <ProjectForm />
        </Section>
      </div>
    </div>
  );
}
