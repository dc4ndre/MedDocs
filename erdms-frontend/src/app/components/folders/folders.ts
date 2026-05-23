import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-folders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './folders.html',
  styleUrl: './folders.css'
})
export class Folders implements OnInit {
  user: any = {};
  folders: any[] = [];
  folderName = '';
  folderAccess = 'public';
  message = '';
  editingFolder: any = null;
  newFolderName = '';
  newFolderAccess = 'public';
  selectedFolder: any = null;
  folderDocuments: any[] = [];

  constructor(
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  sidebarOpen = false;
  currentPath = '';

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('user') || '{}');
    this.loadFolders();
    this.currentPath = this.router.url;
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.currentPath = event.urlAfterRedirects;
      }
    });
  }

  loadFolders() {
    if (this.user.role === 'admin') {
      this.api.getFolders().subscribe((res: any) => {
        this.folders = res;
        this.cdr.detectChanges();
      });
    } else {
      this.api.getPublicFolders().subscribe((res: any) => {
        this.folders = res;
        this.cdr.detectChanges();
      });
    }
  }

  createFolder() {
    if (!this.folderName) return;
    this.api.createFolder({
      name: this.folderName,
      created_by: this.user.id,
      access: this.folderAccess
    }).subscribe(() => {
      this.message = 'Folder created successfully!';
      this.folderName = '';
      this.folderAccess = 'public';
      this.loadFolders();
      this.api.addLog({ user_id: this.user.id, action: 'Created a folder' }).subscribe();
    });
  }

  editFolder(folder: any) {
    this.editingFolder = { ...folder };
    this.newFolderName = folder.name;
    this.newFolderAccess = folder.access;
    this.selectedFolder = folder;
    this.folderDocuments = [];
  }

  viewFolder(folder: any) {
    this.selectedFolder = folder;
    this.api.getDocuments().subscribe((res: any) => {
      this.folderDocuments = res.filter(
        (doc: any) => doc.folder_id == folder.id
      );
      this.cdr.detectChanges();
    });
  }

  closeFolder() {
    this.selectedFolder = null;
    this.folderDocuments = [];
  }

  saveFolder() {
    if (!this.newFolderName) return;
    this.api.updateFolder(this.editingFolder.id, {
      name: this.newFolderName,
      access: this.newFolderAccess
    }).subscribe(() => {
      this.message = 'Folder updated successfully!';
      this.editingFolder = null;
      this.newFolderName = '';
      this.newFolderAccess = 'public';
      this.loadFolders();
      this.api.addLog({ user_id: this.user.id, action: 'Updated a folder' }).subscribe();
    });
  }

  cancelEdit() {
    this.editingFolder = null;
    this.newFolderName = '';
    this.newFolderAccess = 'public';
  }

  deleteFolder(id: number) {
    if (confirm('Are you sure you want to delete this folder?')) {
      this.api.deleteFolder(id).subscribe(() => {
        this.message = 'Folder deleted!';
        this.loadFolders();
        this.api.addLog({ user_id: this.user.id, action: 'Deleted a folder' }).subscribe();
      });
    }
  }

  downloadDocument(filepath: string, title: string, category: string) {
    fetch('http://localhost:3000/' + filepath)
      .then(response => response.blob())
      .then(blob => {
        const ext = filepath.split('.').pop();
        const filename = `[${category}] ${title}.${ext}`;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
        this.api.addLog({ user_id: this.user.id, action: 'Downloaded: ' + title }).subscribe();
      });
  }

  navigate(path: string) {
    this.router.navigate([path]);
  }

  logout() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.api.addLog({ user_id: user.id, action: 'Logged out' }).subscribe(() => {
      localStorage.clear();
      this.router.navigate(['/login']);
    });
  }
}