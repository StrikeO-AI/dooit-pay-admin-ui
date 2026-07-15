import { AmlWorkspace } from "@/components/console/aml-workspace";
import { amlCases } from "@/lib/mock-data";

export default function AmlPage() {
  return <AmlWorkspace cases={amlCases} />;
}
