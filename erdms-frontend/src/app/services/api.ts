import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  private getHeaders() {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // AUTH
  login(data: any) {
    return this.http.post(`${this.baseUrl}/auth/login`, data);
  }

  register(data: any) {
    return this.http.post(`${this.baseUrl}/auth/register`, data);
  }

  changePassword(id: number, data: any) {
    return this.http.put(`${this.baseUrl}/auth/change-password/${id}`, data, { headers: this.getHeaders() });
  }

  // USERS
  getUsers() {
    return this.http.get(`${this.baseUrl}/users`, { headers: this.getHeaders() });
  }

  updateUser(id: number, data: any) {
    return this.http.put(`${this.baseUrl}/users/${id}`, data, { headers: this.getHeaders() });
  }

  deleteUser(id: number) {
    return this.http.delete(`${this.baseUrl}/users/${id}`, { headers: this.getHeaders() });
  }

  // DOCUMENTS
  getDocuments() {
    return this.http.get(`${this.baseUrl}/documents`, { headers: this.getHeaders() });
  }

  getPublicDocuments() {
    return this.http.get(`${this.baseUrl}/documents/public`, { headers: this.getHeaders() });
  }

  uploadDocument(data: FormData) {
    const token = localStorage.getItem('token');
    return this.http.post(`${this.baseUrl}/documents/upload`, data, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    });
  }
  updateDocument(id: number, data: any) {
    return this.http.put(`${this.baseUrl}/documents/${id}`, data, { headers: this.getHeaders() });
  }

  deleteDocument(id: number) {
    return this.http.delete(`${this.baseUrl}/documents/${id}`, { headers: this.getHeaders() });
  }

  // FOLDERS
  getFolders() {
    return this.http.get(`${this.baseUrl}/folders`, { headers: this.getHeaders() });
  }

  getPublicFolders() {
    return this.http.get(`${this.baseUrl}/folders/public`, { headers: this.getHeaders() });
  }

  createFolder(data: any) {
    return this.http.post(`${this.baseUrl}/folders`, data, { headers: this.getHeaders() });
  }

  updateFolder(id: number, data: any) {
    return this.http.put(`${this.baseUrl}/folders/${id}`, data, { headers: this.getHeaders() });
  }

  deleteFolder(id: number) {
    return this.http.delete(`${this.baseUrl}/folders/${id}`, { headers: this.getHeaders() });
  }

  // LOGS
  getLogs() {
    return this.http.get(`${this.baseUrl}/logs`, { headers: this.getHeaders() });
  }

  getUserLogs(id: number) {
    return this.http.get(`${this.baseUrl}/logs/user/${id}`, { headers: this.getHeaders() });
  }

  addLog(data: any) {
    return this.http.post(`${this.baseUrl}/logs`, data, { headers: this.getHeaders() });
  }

  getStats() {
    return this.http.get(`${this.baseUrl}/logs/stats`, { headers: this.getHeaders() });
  }
}