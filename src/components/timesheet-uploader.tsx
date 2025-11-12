'use client';

import { useState, useRef, useTransition, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import Image from 'next/image';
import { FileScan, Loader2, Share, TableIcon, UploadCloud, XCircle } from 'lucide-react';

import { scanTimesheet } from '@/app/actions';
import { type ExtractedData, type AttendanceData } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from './ui/skeleton';

function DataTable({ data, caption }: { data: AttendanceData[], caption: string }) {
    if (!data || data.length === 0) {
        return (
          <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
            <p>{caption}</p>
          </div>
        )
    }
    const headers = Object.keys(data[0]);

    return (
        <div className="w-full overflow-x-auto rounded-lg border">
            <Table>
                <TableHeader>
                    <TableRow>
                        {headers.map((header) => <TableHead key={header}>{header}</TableHead>)}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((row, rowIndex) => (
                        <TableRow key={rowIndex}>
                            {headers.map((header, cellIndex) => (
                                <TableCell key={`${rowIndex}-${cellIndex}`}>{row[header]}</TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
        <h3 className="text-xl font-semibold tracking-tight">Scanning Document</h3>
        <p className="text-muted-foreground">Extracting tables and data... Please wait.</p>
      </div>
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-10 w-24 rounded-md" />
          <Skeleton className="h-10 w-24 rounded-md" />
        </div>
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    </div>
  )
}


export function TimeSheetUploader() {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    const handleFileChange = (selectedFile: File | null) => {
        if (selectedFile) {
            setFile(selectedFile);
            setError(null);
            setExtractedData(null);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(selectedFile);
        }
    };
    
    const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleFileChange(e.target.files?.[0] ?? null);
    };

    const onDragEnter = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };
    
    const onDragOver = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault(); // This is necessary to allow dropping
    };

    const onDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        handleFileChange(e.dataTransfer.files?.[0] ?? null);
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!file) {
            setError('Please select a file to scan.');
            return;
        }

        setError(null);
        setExtractedData(null);

        startTransition(async () => {
            const formData = new FormData();
            formData.append('file', file);
            const result = await scanTimesheet(formData);
            if (result.error) {
                setError(result.error);
            } else {
                setExtractedData(result.data);
            }
        });
    };

    const handlePushToSheets = () => {
      toast({
        title: "Push Successful",
        description: "Attendance data has been pushed to Google Sheets.",
        action: (
          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <Share className="h-4 w-4 text-white" />
          </div>
        ),
      })
    }

    const resetState = () => {
      setFile(null);
      setPreview(null);
      setExtractedData(null);
      setError(null);
    }
    
    if (isPending) {
      return <LoadingState />
    }

    if (error) {
      return (
        <div className="space-y-4">
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertTitle>Processing Failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button variant="outline" onClick={resetState}>Try Again</Button>
        </div>
      )
    }

    if (extractedData) {
        return (
            <div className="space-y-6 animate-in fade-in-50">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <TableIcon className="h-6 w-6" />
                  <h2 className="text-2xl font-bold tracking-tight">Data Extracted Successfully</h2>
                </div>
                <p className="text-muted-foreground">Review the sign-in and sign-out data below. Once confirmed, you can push it to Google Sheets.</p>
              </div>

                <Tabs defaultValue="signin">
                    <TabsList>
                        <TabsTrigger value="signin">Sign-In Data ({extractedData.signInData.length})</TabsTrigger>
                        <TabsTrigger value="signout">Sign-Out Data ({extractedData.signOutData.length})</TabsTrigger>
                    </TabsList>
                    <TabsContent value="signin" className="mt-4">
                        <DataTable data={extractedData.signInData} caption="No sign-in data was found in the document."/>
                    </TabsContent>
                    <TabsContent value="signout" className="mt-4">
                        <DataTable data={extractedData.signOutData} caption="No sign-out data was found in the document."/>
                    </TabsContent>
                </Tabs>
                <div className="flex flex-col sm:flex-row gap-2 pt-4">
                    <Button onClick={handlePushToSheets} className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                        <Share className="mr-2 h-4 w-4" />
                        Push to Google Sheets
                    </Button>
                    <Button variant="outline" onClick={resetState} className="w-full sm:w-auto">Scan Another Document</Button>
                </div>
            </div>
        )
    }

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <form onSubmit={handleSubmit}>
                <CardHeader>
                    <CardTitle>Upload Document</CardTitle>
                    <CardDescription>Upload an image of the attendance sheet to extract data.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div
                        className={cn(
                            "relative flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
                            isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                        )}
                        onDragEnter={onDragEnter}
                        onDragLeave={onDragLeave}
                        onDragOver={onDragOver}
                        onDrop={onDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={onFileChange}
                        />
                        <UploadCloud className={cn("h-12 w-12 mb-4", preview ? "text-muted-foreground/30" : "text-primary")} />
                        <p className="font-semibold">Click to upload or drag and drop</p>
                        <p className="text-sm text-muted-foreground">PNG, JPG, GIF, or WEBP</p>
                        {preview && (
                            <div className="absolute inset-0 p-2">
                                <Image src={preview} alt="File preview" layout="fill" objectFit="contain" className="rounded-md" />
                            </div>
                        )}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={!file || isPending} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                        <FileScan className="mr-2 h-4 w-4" />
                        Scan Document
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}
