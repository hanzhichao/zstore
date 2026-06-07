'use client';
import { useState } from 'react';
import { Pencil, Plus, Trash2, X, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useAppStore } from '@/lib/store';
import type { Category } from '@/lib/types';

const EMOJI_OPTIONS = ['🛠️', '⚡', '🎬', '🎨', '💬', '🎵', '🔧', '📊', '🌐', '💼', '📚', '🎮', '🔐', '✍️', '📦', '🚀', '🎯', '🤖', '🛒', '🗂️'];

function CategoryRow({ category, onEdit, onDelete }: {
  category: Category;
  onEdit: (cat: Category) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted group">
      <span className="text-lg w-6 text-center">{category.icon}</span>
      <span className="flex-1 text-sm">{category.name}</span>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onEdit(category)} className="p-1 rounded hover:bg-background text-muted-foreground hover:text-foreground">
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => onDelete(category.id)} className="p-1 rounded hover:bg-background text-muted-foreground hover:text-red-500">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function CategoryForm({ initial, onSave, onCancel }: {
  initial?: Partial<Category>;
  onSave: (cat: Partial<Category>) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [icon, setIcon] = useState(initial?.icon ?? '📦');
  const [keywords, setKeywords] = useState((initial?.keywords ?? []).join(', '));

  return (
    <div className="flex flex-col gap-3 p-3 rounded-lg border bg-muted/30">
      <div className="flex gap-2">
        <div>
          <Label className="text-xs mb-1 block">Icon</Label>
          <select
            value={icon}
            onChange={e => setIcon(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
          >
            {EMOJI_OPTIONS.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <div className="flex-1">
          <Label className="text-xs mb-1 block">Name</Label>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Category name" className="h-9" />
        </div>
      </div>
      <div>
        <Label className="text-xs mb-1 block">Keywords (comma-separated)</Label>
        <Input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="editor, ide, debug" className="h-9" />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}><X className="h-3.5 w-3.5 mr-1" />Cancel</Button>
        <Button size="sm" onClick={() => onSave({ name, icon, keywords: keywords.split(',').map(k => k.trim()).filter(Boolean) })}>
          <Check className="h-3.5 w-3.5 mr-1" />Save
        </Button>
      </div>
    </div>
  );
}

export function CategoryEditor() {
  const { categories, addCategory, updateCategory, deleteCategory } = useAppStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState(false);

  const handleAdd = (data: Partial<Category>) => {
    if (!data.name) return;
    addCategory({
      id: data.name.toLowerCase().replace(/\s+/g, '-'),
      name: data.name,
      icon: data.icon ?? '📦',
      keywords: data.keywords ?? [],
    });
    setAdding(false);
  };

  const handleEdit = (id: string, data: Partial<Category>) => {
    updateCategory(id, data);
    setEditing(null);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground">
          <Pencil className="h-3.5 w-3.5" />
          Edit Categories
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Categories</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-1">
          {categories.map(cat =>
            editing === cat.id ? (
              <CategoryForm
                key={cat.id}
                initial={cat}
                onSave={(data) => handleEdit(cat.id, data)}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <CategoryRow
                key={cat.id}
                category={cat}
                onEdit={(c) => setEditing(c.id)}
                onDelete={deleteCategory}
              />
            )
          )}
        </div>
        {adding ? (
          <CategoryForm onSave={handleAdd} onCancel={() => setAdding(false)} />
        ) : (
          <Button variant="outline" size="sm" onClick={() => setAdding(true)} className="w-full mt-2">
            <Plus className="h-4 w-4 mr-1" />Add Category
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
