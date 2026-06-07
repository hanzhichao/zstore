'use client';
import { useState } from 'react';
import { Settings2, RefreshCw, Github, Plus, Trash2, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { useAppStore } from '@/lib/store';

interface SourceManagerProps {
  onRefresh: (sourceId?: string) => void;
  loading: boolean;
}

function parseGithubUrl(input: string): string | null {
  // Accept: "owner/repo", "https://github.com/owner/repo", "github.com/owner/repo"
  const clean = input.trim().replace(/\/$/, '');
  const match = /(?:github\.com\/)?([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)/.exec(clean);
  return match?.[1] ?? null;
}

export function SourceManager({ onRefresh, loading }: SourceManagerProps) {
  const { sources, toggleSource, githubRepos, addGithubRepo, removeGithubRepo } = useAppStore();
  const [open, setOpen] = useState(false);
  const [newRepo, setNewRepo] = useState('');
  const [repoError, setRepoError] = useState('');
  const [activeTab, setActiveTab] = useState<'sources' | 'github'>('sources');

  const githubSource = sources.find(s => s.id === 'github');

  const handleAddRepo = () => {
    const slug = parseGithubUrl(newRepo);
    if (!slug) {
      setRepoError('Invalid URL. Use format: owner/repo or https://github.com/owner/repo');
      return;
    }
    addGithubRepo({ repoSlug: slug });
    setNewRepo('');
    setRepoError('');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 h-9">
          <Settings2 className="h-3.5 w-3.5" />
          Sources
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Data Sources</DialogTitle>
        </DialogHeader>

        {/* Tab buttons */}
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          <button
            onClick={() => setActiveTab('sources')}
            className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'sources'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Sources
          </button>
          <button
            onClick={() => setActiveTab('github')}
            className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'github'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Github className="h-3.5 w-3.5" />
            GitHub Repos
            <span className="text-xs bg-muted-foreground/20 rounded-full px-1.5">{githubRepos.length}</span>
          </button>
        </div>

        {activeTab === 'sources' && (
          <div className="flex flex-col gap-4">
            {sources.map(source => (
              <div key={source.id} className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <Label htmlFor={source.id} className="text-sm font-medium cursor-pointer">{source.name}</Label>
                  <p className="text-xs text-muted-foreground">
                    {source.type === 'brew-cask' && 'GUI apps via Homebrew'}
                    {source.type === 'brew-formula' && 'CLI tools via Homebrew'}
                    {source.type === 'github' && `${githubRepos.length} repos tracked`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onRefresh(source.id)}
                    disabled={loading || !source.enabled}
                    title="Refresh this source"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  </Button>
                  <Switch
                    id={source.id}
                    checked={source.enabled}
                    onCheckedChange={() => toggleSource(source.id)}
                  />
                </div>
              </div>
            ))}

            <Separator />
            <p className="text-xs text-muted-foreground">Data is cached for 6 hours. Use the refresh button to update immediately.</p>
            <Button variant="outline" size="sm" onClick={() => onRefresh()} disabled={loading} className="w-full">
              <RefreshCw className={`h-3.5 w-3.5 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh All Enabled Sources
            </Button>
          </div>
        )}

        {activeTab === 'github' && (
          <div className="flex flex-col gap-3">
            {!githubSource?.enabled && (
              <div className="flex items-center gap-2 rounded-md bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 px-3 py-2 text-xs text-yellow-700 dark:text-yellow-400">
                Enable &quot;GitHub Releases&quot; source above to load these apps.
              </div>
            )}

            {/* Add repo input */}
            <div className="flex gap-2">
              <Input
                value={newRepo}
                onChange={e => { setNewRepo(e.target.value); setRepoError(''); }}
                onKeyDown={e => { if (e.key === 'Enter') handleAddRepo(); }}
                placeholder="owner/repo or GitHub URL"
                className="h-9 text-sm"
              />
              <Button size="sm" onClick={handleAddRepo} disabled={!newRepo.trim()} className="gap-1.5 h-9">
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
            </div>
            {repoError && <p className="text-xs text-destructive">{repoError}</p>}

            {/* Repo list */}
            <ScrollArea className="h-64 rounded-md border">
              <div className="p-2">
                {githubRepos.length === 0 ? (
                  <p className="text-center text-xs text-muted-foreground py-8">No GitHub repos added yet</p>
                ) : (
                  githubRepos.map(repo => (
                    <div key={repo.repoSlug} className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted group">
                      <Github className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                      <span className="flex-1 text-xs font-mono truncate">{repo.repoSlug}</span>
                      {repo.name && <span className="text-xs text-muted-foreground hidden group-hover:hidden">{repo.name}</span>}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a
                          href={`https://github.com/${repo.repoSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-0.5 rounded hover:bg-background text-muted-foreground hover:text-foreground"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          onClick={() => removeGithubRepo(repo.repoSlug)}
                          className="p-0.5 rounded hover:bg-background text-muted-foreground hover:text-red-500"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            <p className="text-xs text-muted-foreground">
              {githubRepos.length} repos tracked · GitHub API allows 60 requests/hour without a token.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
