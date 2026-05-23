import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  user: any = {};
  totalUsers = 0;
  totalDocuments = 0;
  totalFolders = 0;
  recentLogs: any[] = [];

  // System usage statistics
  totalLogins = 0;
  totalDownloads = 0;
  totalUploads = 0;
  activeUsers = 0;

  // Sidebar
  sidebarOpen = false;
  currentPath = '';

  constructor(
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('user') || '{}');
    this.currentPath = this.router.url;
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.currentPath = event.urlAfterRedirects;
      }
    });
    this.loadStats();
    this.loadSystemStats();
  }

  loadStats() {
    this.api.getUsers().subscribe((res: any) => {
      this.totalUsers = res.length;
      this.cdr.detectChanges();
    });
    this.api.getDocuments().subscribe((res: any) => {
      this.totalDocuments = res.length;
      this.cdr.detectChanges();
    });
    this.api.getFolders().subscribe((res: any) => {
      this.totalFolders = res.length;
      this.cdr.detectChanges();
    });

    if (this.user.role === 'admin') {
      this.api.getLogs().subscribe((res: any) => {
        this.recentLogs = res.slice(0, 5);
        this.cdr.detectChanges();
      });
    } else {
      this.api.getUserLogs(this.user.id).subscribe((res: any) => {
        this.recentLogs = res.slice(0, 5);
        this.cdr.detectChanges();
      });
    }
  }

  loadSystemStats() {
    this.api.getStats().subscribe((res: any) => {
      this.totalLogins = res.totalLogins;
      this.totalDownloads = res.totalDownloads;
      this.totalUploads = res.totalUploads;
      this.activeUsers = res.activeUsers;
      this.cdr.detectChanges();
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