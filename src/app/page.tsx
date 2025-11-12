import { AppLogo } from "@/components/icons";
import { TimeSheetUploader } from "@/components/timesheet-uploader";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <div className="mr-4 flex items-center">
            <AppLogo className="h-6 w-6 mr-2 text-primary" />
            <span className="font-bold">TimeSheet Scanner</span>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container max-w-4xl py-8 md:py-12">
          <TimeSheetUploader />
        </div>
      </main>
    </div>
  );
}
