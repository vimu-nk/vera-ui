import { BottomSheet, BottomSheetContent, Button, DrawerTrigger } from "@vera-ui/react";

export default function Example() {
  return (
    <BottomSheet snapPoints={[0.5, 1]}>
      <DrawerTrigger render={<Button variant="secondary" />}>Open Half Way</DrawerTrigger>
      <BottomSheetContent title="Stops Today" description="Pull it up to see them all.">
        <ol className="grid gap-3 type-body-01">
          {["Albany", "Burlington", "Camden", "Lincoln", "Providence", "Ithaca", "New York"].map(
            (city) => (
              <li key={city}>{city}</li>
            ),
          )}
        </ol>
      </BottomSheetContent>
    </BottomSheet>
  );
}
