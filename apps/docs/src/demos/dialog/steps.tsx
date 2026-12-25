import {
  Button,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Field,
  TextArea,
  TextInput,
} from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [step, setStep] = useState(1);
  return (
    <Dialog onOpenChange={() => setStep(1)}>
      <DialogTrigger render={<Button variant="secondary" />}>Book a Repair</DialogTrigger>
      <DialogContent
        title={["Vehicle", "Work", "Day"][step - 1]}
        step={step}
        stepCount={3}
        footer={
          <>
            {step > 1 && (
              <Button variant="secondary" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button onClick={() => setStep(step + 1)}>Next</Button>
            ) : (
              <DialogClose render={<Button />}>Book Repair</DialogClose>
            )}
          </>
        }
      >
        {step === 1 && (
          <Field label="Plate">
            <TextInput defaultValue="UTT-6173" />
          </Field>
        )}
        {step === 2 && (
          <Field label="What Is Wrong?">
            <TextArea rows={3} />
          </Field>
        )}
        {step === 3 && (
          <Field label="Day">
            <DatePicker />
          </Field>
        )}
      </DialogContent>
    </Dialog>
  );
}
