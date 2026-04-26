export const RELEASE_STEPS = [
  { key: "code_freeze", label: "Code Freeze" },
  { key: "run_tests", label: "Run Tests" },
  { key: "update_changelog", label: "Update Changelog" },
  { key: "build_artifacts", label: "Build Artifacts" },
  { key: "deploy_staging", label: "Deploy to Staging" },
  { key: "qa_signoff", label: "QA Sign-off" },
  { key: "deploy_production", label: "Deploy to Production" },
  { key: "post_deploy_check", label: "Post-deploy Verification" },
] as const;

export type StepKey = (typeof RELEASE_STEPS)[number]["key"];
