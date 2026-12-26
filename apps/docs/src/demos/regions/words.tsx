import { FormatProvider, Pagination, SegmentedControl, type WordSettings } from "@vera-ui/react";
import { useState } from "react";

// Outside the component, so the words stay the same object each time.
const german: WordSettings = {
  pagination: {
    label: "Seiten",
    range: (rows, noun, total) => (total ? `${rows} von ${total} ${noun}` : `${rows} ${noun}`),
    perPage: "Pro Seite",
    nounPerPage: (noun) => `${noun} pro Seite`,
    page: (page, pages) => (pages ? `Seite ${page} von ${pages}` : `Seite ${page}`),
    firstPage: "Erste Seite",
    lastPage: "Letzte Seite",
    goToPage: "Gehe zu Seite",
    previous: "Zurück",
    previousPage: "Vorige Seite",
    next: "Weiter",
    nextPage: "Nächste Seite",
    backFive: "Fünf Seiten zurück",
    forwardFive: "Fünf Seiten vor",
  },
};

export default function Example() {
  const [language, setLanguage] = useState("de-DE");
  const [page, setPage] = useState(4);
  const [size, setSize] = useState(25);
  const isGerman = language === "de-DE";
  return (
    <FormatProvider locale={language} words={isGerman ? german : undefined}>
      <div className="flex w-full flex-col gap-6">
        <SegmentedControl
          aria-label="Language"
          className="self-start"
          value={language}
          onValueChange={setLanguage}
          options={[
            { value: "de-DE", label: "German" },
            { value: "en-US", label: "English" },
          ]}
        />
        <Pagination
          page={page}
          onPageChange={setPage}
          pageSize={size}
          pageSizes={[25, 50]}
          onPageSizeChange={(next) => {
            setSize(next);
            setPage(1);
          }}
          total={1284}
          noun={isGerman ? "Rechnungen" : "invoices"}
        />
      </div>
    </FormatProvider>
  );
}
