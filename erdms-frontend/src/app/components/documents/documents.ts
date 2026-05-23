import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './documents.html',
  styleUrl: './documents.css'
})
export class Documents implements OnInit {
  user: any = {};
  documents: any[] = [];
  folders: any[] = [];

  // Upload fields
  title = '';
  description = '';
  category = '';
  access = 'public';
  categories = [
    'Patient Records',
    'Medical Certificates',
    'Laboratory Results',
    'Prescriptions',
    'Billing and Payments',
    'Incident Reports',
    'Staff Records',
    'Administrative',
    'Legal Documents',
    'Others'
  ];
  folder_id = '';
  selectedFile: File | null = null;
  message = '';

  // Edit fields
  editingDocument: any = null;

  // Filter fields
  selectedFolderFilter = '';
  selectedCategoryFilter = '';
  searchKeyword = '';
  filteredDocuments: any[] = [];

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
    this.loadDocuments();
    this.loadFolders();
    this.currentPath = this.router.url;
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.currentPath = event.urlAfterRedirects;
      }
    });
  }

  loadDocuments() {
    if (this.user.role === 'admin') {
      this.api.getDocuments().subscribe((res: any) => {
        this.documents = res;
        this.applyFilter();
        this.cdr.detectChanges();
      });
    } else {
      this.api.getPublicDocuments().subscribe((res: any) => {
        this.documents = res;
        this.applyFilter();
        this.cdr.detectChanges();
      });
    }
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

  applyFilter() {
    let filtered = this.documents;

    if (this.selectedFolderFilter) {
      filtered = filtered.filter(
        (doc: any) => doc.folder_id == this.selectedFolderFilter
      );
    }

    if (this.selectedCategoryFilter) {
      filtered = filtered.filter(
        (doc: any) => doc.category == this.selectedCategoryFilter
      );
    }

    if (this.searchKeyword) {
      filtered = filtered.filter(
        (doc: any) =>
          doc.title.toLowerCase().includes(this.searchKeyword.toLowerCase()) ||
          doc.description.toLowerCase().includes(this.searchKeyword.toLowerCase())
      );
    }

    this.filteredDocuments = filtered;
    this.cdr.detectChanges();
  }

  getFolderName(folderId: number) {
    const folder = this.folders.find((f: any) => f.id == folderId);
    return folder ? folder.name : 'No Folder';
  }

  onFileChange(event: any) {
    this.selectedFile = event.target.files[0];
  }

  uploadDocument() {
    if (!this.title) {
      this.message = '❌ Document title is required.';
      return;
    }
    if (!this.selectedFile) {
      this.message = '❌ Please select a file.';
      return;
    }

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('title', this.title);
    formData.append('description', this.description);
    formData.append('category', this.category);
    formData.append('folder_id', this.folder_id);
    formData.append('uploaded_by', this.user.id);
    formData.append('access', this.access);

    this.api.uploadDocument(formData).subscribe({
      next: () => {
        this.message = '✅ Document uploaded successfully!';
        this.title = '';
        this.description = '';
        this.category = '';
        this.folder_id = '';
        this.access = 'public';
        this.selectedFile = null;

        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) fileInput.value = '';

        this.loadDocuments();
        this.api.addLog({ user_id: this.user.id, action: 'Uploaded a document' }).subscribe();
      },
      error: (err: any) => {
        this.message = '❌ ' + (err.error?.message || 'Upload failed.');
      }
    });
  }

  editDocument(doc: any) {
    this.editingDocument = { ...doc };
  }

  saveDocument() {
    this.api.updateDocument(this.editingDocument.id, {
      title: this.editingDocument.title,
      description: this.editingDocument.description,
      category: this.editingDocument.category,
      folder_id: this.editingDocument.folder_id,
      access: this.editingDocument.access
    }).subscribe(() => {
      this.message = 'Document updated successfully!';
      this.editingDocument = null;
      this.loadDocuments();
      this.api.addLog({ user_id: this.user.id, action: 'Edited document metadata' }).subscribe();
    });
  }

  cancelEdit() {
    this.editingDocument = null;
  }

  deleteDocument(id: number) {
    if (confirm('Are you sure you want to delete this document?')) {
      this.api.deleteDocument(id).subscribe(() => {
        this.message = 'Document deleted!';
        this.loadDocuments();
        this.api.addLog({ user_id: this.user.id, action: 'Deleted a document' }).subscribe();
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