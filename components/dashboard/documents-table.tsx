import Link from "next/link";
import { deleteDocumentAction } from "@/app/actions/documents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export type DocRow = { id: string; title: string; type: string; fileName: string; employee: string; createdAt: string; confidential: boolean };

export function DocumentsTable({ rows, canDelete }: { rows: DocRow[]; canDelete: boolean }) {
  return (
    <Card className="border-border/80 bg-card/80 py-0 shadow-none">
      <CardHeader className="border-b border-border/70 px-5 py-5">
        <CardTitle className="font-heading text-lg font-semibold">Documents</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">Uploaded files stored in Cloudflare R2.</p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow className="border-border/70 hover:bg-transparent"><TableHead className="px-5">Title</TableHead><TableHead>Type</TableHead><TableHead>Employee</TableHead><TableHead>File</TableHead><TableHead>Uploaded</TableHead><TableHead className="px-5 text-right">Action</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="px-5 py-10 text-center text-sm text-muted-foreground">No documents found.</TableCell></TableRow>
              ) : rows.map((d) => (
                <TableRow key={d.id} className="border-border/60">
                  <TableCell className="px-5"><p className="font-medium text-foreground">{d.title}</p>{d.confidential ? <p className="text-[11px] text-muted-foreground">Confidential</p> : null}</TableCell>
                  <TableCell><Badge className="rounded-lg border border-border bg-muted text-muted-foreground">{d.type.replaceAll("_"," ")}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{d.employee}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-muted-foreground">{d.fileName}</TableCell>
                  <TableCell className="text-muted-foreground">{d.createdAt}</TableCell>
                  <TableCell className="px-5 text-right">
                    <div className="flex justify-end gap-2">
                      <Button asChild size="sm" variant="outline" className="rounded-lg"><Link href={`/api/documents/${d.id}/download`} target="_blank">Download</Link></Button>
                      {canDelete ? <form action={deleteDocumentAction}><input type="hidden" name="id" value={d.id} /><Button type="submit" size="sm" variant="outline" className="rounded-lg text-rose-700 dark:text-rose-300">Delete</Button></form> : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
