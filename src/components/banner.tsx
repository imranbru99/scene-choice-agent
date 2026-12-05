import { errorText } from "@/lib/format";

export function Banner({ saved, error }: { saved?: string; error?: string }) {
  if (error) {
    return (
      <p className="alert" role="alert">
        {errorText(error)}
      </p>
    );
  }
  if (saved === "queued") {
    return <p className="notice">A matching AIM_FILE job is already waiting.</p>;
  }
  if (saved) {
    return <p className="notice">Saved on the desk.</p>;
  }
  return null;
}
