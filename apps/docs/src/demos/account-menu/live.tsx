import { AccountMenu } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system");
  const [density, setDensity] = useState<"default" | "compact">("default");
  return (
    <AccountMenu
      name="Nicole Parker"
      email="nicole@vera-works.example"
      theme={theme}
      onThemeChange={setTheme}
      density={density}
      onDensityChange={setDensity}
      onSignOut={() => undefined}
    />
  );
}
