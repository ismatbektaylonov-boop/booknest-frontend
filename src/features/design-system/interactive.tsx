"use client";

import {
  ArrowRight,
  ChevronDown,
  CircleHelp,
  SlidersHorizontal,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { ResponsiveGrid } from "@/components/layout/primitives";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pagination } from "@/components/ui/pagination";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function InteractionPreview() {
  const [email, setEmail] = useState("");
  const [formStatus, setFormStatus] = useState<"idle" | "error" | "success">(
    "idle",
  );
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("Recommended");
  const [sheetChoice, setSheetChoice] = useState("Any room");
  const [buttonChoice, setButtonChoice] = useState<string>();
  const emailInvalid = formStatus === "error";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem(
      "email",
    ) as HTMLInputElement;
    if (!input.validity.valid) {
      setFormStatus("error");
      input.focus();
      return;
    }
    setFormStatus("success");
  }

  return (
    <ResponsiveGrid columns={2} className="items-start">
      <Card>
        <CardHeader>
          <h3 className="font-display text-h3 text-primary">Form controls</h3>
        </CardHeader>
        <CardContent>
          <form noValidate onSubmit={handleSubmit} className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="preview-email">Email address</Label>
              <Input
                id="preview-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                aria-invalid={emailInvalid || undefined}
                aria-describedby={
                  emailInvalid ? "preview-email-error" : undefined
                }
                onChange={(event) => {
                  setEmail(event.target.value);
                  setFormStatus("idle");
                }}
              />
              {emailInvalid && (
                <p
                  id="preview-email-error"
                  role="alert"
                  className="text-small text-destructive"
                >
                  Enter a valid email address.
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="preview-room">Room preference</Label>
              <Select defaultValue="any" name="room">
                <SelectTrigger id="preview-room">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any room</SelectItem>
                  <SelectItem value="terrace">Private terrace</SelectItem>
                  <SelectItem value="suite">Suite</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="preview-notes">Special requests</Label>
              <Textarea
                id="preview-notes"
                name="notes"
                placeholder="Let us know what would make your stay more comfortable"
                rows={2}
              />
            </div>
            <div className="flex min-h-8 items-center gap-2.5">
              <Checkbox id="preview-updates" name="updates" />
              <Label
                htmlFor="preview-updates"
                className="cursor-pointer font-medium"
              >
                Send me stay updates
              </Label>
            </div>
            <fieldset className="grid gap-2">
              <legend
                id="preview-bedding-label"
                className="mb-2 text-label font-semibold"
              >
                Bed preference
              </legend>
              <RadioGroup
                defaultValue="king"
                name="bed"
                aria-labelledby="preview-bedding-label"
                className="flex flex-wrap gap-x-5 gap-y-2"
              >
                <div className="flex min-h-8 items-center gap-2.5">
                  <RadioGroupItem id="preview-king" value="king" />
                  <Label
                    htmlFor="preview-king"
                    className="cursor-pointer font-medium"
                  >
                    King
                  </Label>
                </div>
                <div className="flex min-h-8 items-center gap-2.5">
                  <RadioGroupItem id="preview-twin" value="twin" />
                  <Label
                    htmlFor="preview-twin"
                    className="cursor-pointer font-medium"
                  >
                    Twin
                  </Label>
                </div>
              </RadioGroup>
            </fieldset>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit">
                Validate form <ArrowRight aria-hidden="true" />
              </Button>
              {formStatus === "success" && (
                <p role="status" className="text-small text-success">
                  The preview form is valid.
                </p>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:gap-5">
        <Card>
          <CardHeader>
            <h3 className="font-display text-h3 text-primary">
              Buttons and status
            </h3>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["default", "Primary"],
                  ["secondary", "Secondary"],
                  ["outline", "Outline"],
                  ["ghost", "Ghost"],
                  ["destructive", "Destructive"],
                  ["link", "Link style"],
                ] as const
              ).map(([variant, label]) => (
                <Button
                  key={variant}
                  variant={variant}
                  onClick={() => setButtonChoice(label)}
                >
                  {label}
                </Button>
              ))}
              <Button disabled>Disabled</Button>
              <Button loading>Checking</Button>
            </div>
            {buttonChoice && (
              <p role="status" className="text-small text-muted-foreground">
                {buttonChoice} action selected.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="destructive">Error</Badge>
              <Badge variant="outline">Neutral</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="font-display text-h3 text-primary">
              Menus and overlays
            </h3>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    aria-label={`Sort examples: ${sort}`}
                  >
                    {sort} <ChevronDown aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onSelect={() => setSort("Recommended")}>
                    Recommended
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setSort("Price ascending")}>
                    Price ascending
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem disabled>Guest rating</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary">Open dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogTitle>Review your selection</DialogTitle>
                  <DialogDescription>
                    This is an interactive component preview. Closing it returns
                    focus to the trigger.
                  </DialogDescription>
                  <div className="mt-6 flex justify-end">
                    <DialogClose asChild>
                      <Button>Done</Button>
                    </DialogClose>
                  </div>
                </DialogContent>
              </Dialog>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost">
                    <SlidersHorizontal aria-hidden="true" /> Open sheet
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetTitle>Room preferences</SheetTitle>
                  <SheetDescription>
                    Adjust a preference within this preview.
                  </SheetDescription>
                  <div className="mt-6 grid gap-2">
                    <Label htmlFor="sheet-room">Room type</Label>
                    <Select value={sheetChoice} onValueChange={setSheetChoice}>
                      <SelectTrigger id="sheet-room">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Any room">Any room</SelectItem>
                        <SelectItem value="Suite">Suite</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <SheetClose asChild>
                    <Button className="mt-6">Apply preference</Button>
                  </SheetClose>
                </SheetContent>
              </Sheet>
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Preview information"
                    >
                      <CircleHelp aria-hidden="true" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    All choices stay in this preview.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Pagination
              page={page}
              totalPages={3}
              onPageChange={setPage}
              label="Example pages"
              previousLabel="Previous page"
              nextLabel="Next page"
              pageLabel={`Page ${page} of 3`}
            />
          </CardContent>
        </Card>

        <Alert variant="warning">
          <AlertTitle>Illustrative availability</AlertTitle>
          <AlertDescription>
            The examples on this page are for development and do not connect to
            inventory.
          </AlertDescription>
        </Alert>
      </div>
    </ResponsiveGrid>
  );
}
