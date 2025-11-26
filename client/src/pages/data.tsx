import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Plus,
  Eye,
  Pencil,
  Trash2,
  Download,
  MoreHorizontal,
  Database,
  MessageSquare,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { FileUploader } from '@/components/file-uploader';
import { DataTable } from '@/components/data-table';
import { useDatasetStore, useAppStore } from '@/lib/store';
import { apiRequest } from '@/lib/queryClient';
import type { Dataset } from '@shared/schema';

export default function DataPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { datasets, setDatasets, addDataset, removeDataset } = useDatasetStore();
  const { setSelectedDatasetId, setChatOpen } = useAppStore();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [viewingDataset, setViewingDataset] = useState<Dataset | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [datasetToDelete, setDatasetToDelete] = useState<string | null>(null);

  const { isLoading, error } = useQuery({
    queryKey: ['/api/datasets'],
    queryFn: async () => {
      const response = await fetch('/api/datasets');
      if (!response.ok) throw new Error('Failed to fetch datasets');
      const data = await response.json();
      setDatasets(data);
      return data;
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach((file) => formData.append('files', file));
      const response = await fetch('/api/datasets/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: (data) => {
      if (data.datasets) {
        data.datasets.forEach((d: Dataset) => addDataset(d));
      }
      queryClient.invalidateQueries({ queryKey: ['/api/datasets'] });
      setUploadDialogOpen(false);
      toast({
        title: t('common.success'),
        description: 'Files uploaded successfully',
      });
    },
    onError: () => {
      toast({
        variant: 'destructive',
        title: t('common.error'),
        description: 'Failed to upload files',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/datasets/${id}`);
    },
    onSuccess: () => {
      if (datasetToDelete) {
        removeDataset(datasetToDelete);
      }
      queryClient.invalidateQueries({ queryKey: ['/api/datasets'] });
      setDeleteDialogOpen(false);
      setDatasetToDelete(null);
      toast({
        title: t('common.success'),
        description: 'Dataset deleted successfully',
      });
    },
  });

  const handleChatWithData = (dataset: Dataset) => {
    setSelectedDatasetId(dataset.id);
    setChatOpen(true);
  };

  const handleDelete = (id: string) => {
    setDatasetToDelete(id);
    setDeleteDialogOpen(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const columns = [
    {
      key: 'name',
      label: t('data.fileName'),
      sortable: true,
      render: (value: unknown, row: Record<string, unknown>) => (
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
            <Database className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="font-medium">{String(value)}</p>
            <p className="text-xs text-muted-foreground">{String(row.fileName || '')}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'rowCount',
      label: t('data.rows'),
      sortable: true,
      render: (value: unknown) => (
        <Badge variant="secondary">{Number(value).toLocaleString()}</Badge>
      ),
    },
    {
      key: 'columnCount',
      label: t('data.columns'),
      sortable: true,
    },
    {
      key: 'fileSize',
      label: t('data.size'),
      sortable: true,
      render: (value: unknown) => formatFileSize(Number(value)),
    },
    {
      key: 'createdAt',
      label: t('data.uploaded'),
      sortable: true,
      render: (value: unknown) => formatDate(String(value)),
    },
  ];

  const tableActions = (row: Record<string, unknown>) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" data-testid={`actions-${row.id}`}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setViewingDataset(row as unknown as Dataset)}>
          <Eye className="h-4 w-4 mr-2" />
          {t('data.view')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleChatWithData(row as unknown as Dataset)}>
          <MessageSquare className="h-4 w-4 mr-2" />
          Chat with AI
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive"
          onClick={() => handleDelete(String(row.id))}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          {t('data.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('data.title')}</h1>
          <p className="text-muted-foreground mt-1">
            Manage and analyze your datasets
          </p>
        </div>
        <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-upload">
              <Plus className="h-4 w-4 mr-2" />
              {t('data.upload')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{t('data.uploadTitle')}</DialogTitle>
              <DialogDescription>
                Upload CSV or Excel files to analyze
              </DialogDescription>
            </DialogHeader>
            <FileUploader
              onUpload={async (files) => {
                await uploadMutation.mutateAsync(files);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {datasets.length === 0 && !isLoading ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Database className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg">{t('data.noData')}</h3>
            <p className="text-muted-foreground text-sm mt-1 text-center max-w-sm">
              {t('data.noDataDesc')}
            </p>
            <Button className="mt-6" onClick={() => setUploadDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              {t('data.upload')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-6">
            <DataTable
              columns={columns}
              data={datasets as unknown as Record<string, unknown>[]}
              selectable
              actions={tableActions}
              onDelete={(rows) => {
                rows.forEach((row) => handleDelete(String(row.id)));
              }}
              onExport={(rows) => {
                toast({
                  title: 'Export started',
                  description: `Exporting ${rows.length} datasets`,
                });
              }}
            />
          </CardContent>
        </Card>
      )}

      <Sheet open={!!viewingDataset} onOpenChange={() => setViewingDataset(null)}>
        <SheetContent className="sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{viewingDataset?.name}</SheetTitle>
            <SheetDescription>
              {viewingDataset?.rowCount.toLocaleString()} rows · {viewingDataset?.columnCount} columns
            </SheetDescription>
          </SheetHeader>
          {viewingDataset && (
            <div className="mt-6 space-y-4">
              <div>
                <h4 className="font-medium mb-2">Columns</h4>
                <div className="flex flex-wrap gap-2">
                  {viewingDataset.columns.map((col) => (
                    <Badge key={col.name} variant="secondary">
                      {col.name}
                      <span className="ml-1 text-muted-foreground">({col.type})</span>
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-2">Preview</h4>
                <div className="border rounded-md overflow-auto max-h-96">
                  <table className="w-full text-sm">
                    <thead className="bg-muted sticky top-0">
                      <tr>
                        {viewingDataset.columns.map((col) => (
                          <th key={col.name} className="px-3 py-2 text-left font-medium">
                            {col.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {viewingDataset.data.slice(0, 20).map((row, i) => (
                        <tr key={i} className="border-t">
                          {viewingDataset.columns.map((col) => (
                            <td key={col.name} className="px-3 py-2">
                              {String((row as Record<string, unknown>)[col.name] ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => handleChatWithData(viewingDataset)}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Chat with AI
                </Button>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Dataset</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this dataset? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={() => datasetToDelete && deleteMutation.mutate(datasetToDelete)}
              disabled={deleteMutation.isPending}
            >
              {t('common.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
