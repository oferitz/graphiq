import { GraphiQ } from "graphiq";
import { infoPlugin } from "./examples/example-plugin";

export function App() {
  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <GraphiQ
        endpoint="http://localhost:3000/graphql"
        defaultQuery={`# Welcome to GraphiQ
# Click fields in the Explorer (compass icon in sidebar)
# or type with autocomplete (Ctrl+Space)

{
  countries {
    name
    capital
    emoji
    currency
    languages {
      name
    }
  }
}`}
        plugins={[infoPlugin]}
      />
    </div>
  );
}
