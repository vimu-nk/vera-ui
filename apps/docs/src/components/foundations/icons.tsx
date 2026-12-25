import {
  Airplane,
  Anchor,
  ArrowsClockwise,
  Bank,
  Bell,
  Boat,
  BookOpen,
  Bus,
  Calendar,
  Camera,
  ChartBar,
  ChatCircle,
  CheckCircle,
  Clock,
  Copy,
  CreditCard,
  DownloadSimple,
  EnvelopeSimple,
  Exam,
  Eye,
  FilePdf,
  FloppyDisk,
  Funnel,
  Gear,
  GraduationCap,
  House,
  type Icon as IconType,
  IdentificationCard,
  Lock,
  MagnifyingGlass,
  MapPin,
  Money,
  Package,
  Paperclip,
  PencilSimple,
  Phone,
  Plus,
  Printer,
  Receipt,
  ShieldCheck,
  SignOut,
  SortAscending,
  Storefront,
  Trash,
  Truck,
  User,
  UsersThree,
  Warehouse,
  Warning,
  Wrench,
  X,
} from "@phosphor-icons/react";
import {
  announce,
  Icon,
  type IconWeight,
  SearchInput,
  SegmentedControl,
  Tooltip,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";

const ICONS: [name: string, icon: IconType, words: string][] = [
  ["Plus", Plus, "add new create"],
  ["PencilSimple", PencilSimple, "edit change"],
  ["Trash", Trash, "delete remove bin"],
  ["FloppyDisk", FloppyDisk, "save"],
  ["Copy", Copy, "duplicate"],
  ["MagnifyingGlass", MagnifyingGlass, "search find"],
  ["Funnel", Funnel, "filter"],
  ["SortAscending", SortAscending, "sort order"],
  ["DownloadSimple", DownloadSimple, "download export"],
  ["Printer", Printer, "print"],
  ["Paperclip", Paperclip, "attach file"],
  ["ArrowsClockwise", ArrowsClockwise, "refresh sync"],
  ["X", X, "close cancel"],
  ["Gear", Gear, "settings"],
  ["House", House, "home"],
  ["Bell", Bell, "notification alert"],
  ["Eye", Eye, "view show"],
  ["Lock", Lock, "private secure"],
  ["ShieldCheck", ShieldCheck, "safe security"],
  ["SignOut", SignOut, "log out leave"],
  ["CheckCircle", CheckCircle, "done success"],
  ["Warning", Warning, "problem careful"],
  ["Clock", Clock, "time hours"],
  ["Calendar", Calendar, "date day"],
  ["User", User, "person account"],
  ["UsersThree", UsersThree, "team people employees"],
  ["IdentificationCard", IdentificationCard, "id employee badge"],
  ["ChatCircle", ChatCircle, "message comment"],
  ["EnvelopeSimple", EnvelopeSimple, "email mail"],
  ["Phone", Phone, "call"],
  ["Camera", Camera, "photo scan"],
  ["Money", Money, "pay salary cash"],
  ["Bank", Bank, "finance transfer"],
  ["CreditCard", CreditCard, "payment"],
  ["Receipt", Receipt, "invoice bill"],
  ["ChartBar", ChartBar, "report dashboard"],
  ["FilePdf", FilePdf, "document"],
  ["GraduationCap", GraduationCap, "student school"],
  ["Exam", Exam, "test scores"],
  ["BookOpen", BookOpen, "course read"],
  ["MapPin", MapPin, "place address"],
  ["Truck", Truck, "delivery transport"],
  ["Bus", Bus, "vehicle fleet"],
  ["Wrench", Wrench, "repair workshop"],
  ["Boat", Boat, "ship vessel"],
  ["Anchor", Anchor, "port berth"],
  ["Airplane", Airplane, "flight travel leave"],
  ["Package", Package, "box stock"],
  ["Warehouse", Warehouse, "storage stock"],
  ["Storefront", Storefront, "store branch"],
];

/** Fifty icons that business apps use most. A click copies the import line. */
export function IconList(): ReactElement {
  const [query, setQuery] = useState("");
  const [weight, setWeight] = useState<IconWeight>("regular");
  const [copied, setCopied] = useState("");
  const typed = query.trim().toLowerCase();
  const shown = ICONS.filter(([name, , words]) => `${name} ${words}`.toLowerCase().includes(typed));
  return (
    <div className="my-6">
      <div className="flex flex-wrap gap-3">
        <SearchInput
          className="w-64 max-md:w-full"
          aria-label="Search Icons"
          placeholder="Such as delete, pay or school"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          onClear={() => setQuery("")}
          clearable
        />
        <SegmentedControl
          aria-label="Weight"
          value={weight}
          onValueChange={(next) => setWeight(next as IconWeight)}
          options={[
            { value: "light", label: "Light" },
            { value: "regular", label: "Regular" },
            { value: "bold", label: "Bold" },
            { value: "fill", label: "Fill" },
          ]}
        />
      </div>
      <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-1">
        {shown.map(([name, icon]) => (
          <Tooltip key={name} content={copied === name ? "Import Copied" : name}>
            <button
              type="button"
              aria-label={`Copy Import of ${name}`}
              onBlur={() => setCopied("")}
              onClick={() => {
                setCopied(name);
                navigator.clipboard
                  .writeText(`import { ${name} } from "@phosphor-icons/react";`)
                  .then(
                    () => announce("Import Copied"),
                    () => announce("Copy Failed"),
                  );
              }}
              className="flex h-14 cursor-pointer items-center justify-center rounded-control outline-none hover:bg-layer-01-hover focus-visible:outline-2 focus-visible:outline-focus"
            >
              <Icon icon={icon} size="lg" weight={weight} />
            </button>
          </Tooltip>
        ))}
      </div>
      {shown.length === 0 && (
        <p className="type-body-01 text-text-secondary">
          Not in this short list. Phosphor has about 1,500 more.
        </p>
      )}
    </div>
  );
}
