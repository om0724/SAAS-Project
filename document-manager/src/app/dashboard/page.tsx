"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Document {
  id: number;
  title: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  fileUrl: string;
  createdAt: string;
  approvedAt?: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  approvedBy?: {
    id: number;
    name: string;
    email: string;
  };
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchDocuments();
    }
  }, [user]);

  const fetchUser = async () => {
    const res = await fetch("/api/me", {
      credentials: "include",
    });

    if (res.ok) {
      const data = await res.json();
      setUser(data);
    } else {
      router.push("/login");
    }
  };

  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/document", {
        credentials: "include",
      });

      const data = await res.json();
      setDocuments(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  const createDocument = async () => {
    if (!title || !file) return;

    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);

    await fetch("/api/document", {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    setTitle("");
    setFile(null);
    fetchDocuments();
  };

  const deleteDocument = async (id: number) => {
    await fetch(`/api/document?id=${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    fetchDocuments();
  };

  const approveDocument = async (id: number) => {
    await fetch("/api/document", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "APPROVED" }),
    });
    fetchDocuments();
  };

  const rejectDocument = async (id: number) => {
    await fetch("/api/document", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "REJECTED" }),
    });
    fetchDocuments();
  };

  const logout = async () => {
    await fetch("/api/logout", {
      method: "POST",
      credentials: "include",
    });
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{background: "var(--color-background-tertiary)"}}>
        <div style={{color: "var(--color-text-primary)"}}>Loading...</div>
      </div>
    );
  }

  const stats = [
    {
      label: "Total Documents",
      value: documents.length,
      sub: `${documents.filter(d => d.status === "APPROVED").length} approved`,
    },
    {
      label: "Pending Review",
      value: documents.filter(d => d.status === "PENDING").length,
      sub: "Needs attention",
    },
    {
      label: "Approved",
      value: documents.filter(d => d.status === "APPROVED").length,
      sub: `${documents.length > 0 ? Math.round((documents.filter(d => d.status === "APPROVED").length / documents.length) * 100) : 0}% approval rate`,
    },
    {
      label: "Rejected",
      value: documents.filter(d => d.status === "REJECTED").length,
      sub: "Documents rejected",
    },
  ];

  const recentDocuments = documents.slice(0, 5);

  return (
    <div className="flex" style={{height: "100vh", minHeight: "640px", background: "var(--color-background-tertiary)", overflow: "hidden"}}>
      {/* SIDEBAR */}
      <aside style={{
        width: "220px",
        minWidth: "220px",
        background: "var(--color-background-primary)",
        borderRight: "0.5px solid var(--color-border-tertiary)",
        display: "flex",
        flexDirection: "column",
        padding: 0
      }}>
        {/* Logo */}
        <div style={{
          padding: "20px 16px 16px",
          borderBottom: "0.5px solid var(--color-border-tertiary)"
        }}>
          <div style={{
            fontSize: "16px",
            fontWeight: 500,
            color: "var(--color-text-primary)",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <div style={{
              width: "28px",
              height: "28px",
              background: "#534AB7",
              borderRadius: "7px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <svg viewBox="0 0 24 24" style={{width: "16px", height: "16px", fill: "white"}}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm0 1.5L19.5 8H14V3.5zM6 20V4h6v6h6v10H6z"/>
              </svg>
            </div>
            DocManager
          </div>
        </div>

        {/* Navigation Sections */}
        <div style={{padding: "14px 10px 4px"}}>
          <div style={{fontSize: "10px", fontWeight: 500, color: "var(--color-text-tertiary)", letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 6px", marginBottom: "4px"}}>
            Main
          </div>
          
          {[
            { name: "Dashboard", badge: null },
            { name: "All Documents", badge: documents.length },
            { name: "Pending Review", badge: documents.filter(d => d.status === "PENDING").length },
            { name: "Approved", badge: null },
            { name: "Users", badge: null }
          ].map((item) => (
            <div
              key={item.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "9px",
                padding: "7px 8px",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "13.5px",
                color: item.name === "Dashboard" ? "#534AB7" : "var(--color-text-secondary)",
                background: item.name === "Dashboard" ? "#EEEDFE" : "transparent",
                marginBottom: "1px",
                fontWeight: item.name === "Dashboard" ? 500 : 400,
                transition: "background 0.12s",
                justifyContent: "space-between"
              }}
              onMouseEnter={(e) => {
                if (item.name !== "Dashboard") {
                  (e.target as HTMLDivElement).style.background = "var(--color-background-secondary)";
                  (e.target as HTMLDivElement).style.color = "var(--color-text-primary)";
                }
              }}
              onMouseLeave={(e) => {
                if (item.name !== "Dashboard") {
                  (e.target as HTMLDivElement).style.background = "transparent";
                  (e.target as HTMLDivElement).style.color = "var(--color-text-secondary)";
                }
              }}
            >
              <div style={{display: "flex", alignItems: "center", gap: "9px"}}>
                <svg style={{width: "16px", height: "16px", opacity: 0.7, flexShrink: 0}} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10 2H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm0 8H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2zm10-8h-6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm0 8h-6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2z"/>
                </svg>
                {item.name}
              </div>
              {item.badge !== null && (
                <span style={{
                  marginLeft: "auto",
                  background: item.name === "Pending Review" ? "#BA7517" : "#534AB7",
                  color: "white",
                  fontSize: "10px",
                  fontWeight: 500,
                  padding: "1px 6px",
                  borderRadius: "20px"
                }}>
                  {item.badge}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Settings Section */}
        <div style={{padding: "14px 10px 4px"}}>
          <div style={{fontSize: "10px", fontWeight: 500, color: "var(--color-text-tertiary)", letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 6px", marginBottom: "4px"}}>
            Settings
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "9px",
              padding: "7px 8px",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "13.5px",
              color: "var(--color-text-secondary)",
              transition: "background 0.12s"
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLDivElement).style.background = "var(--color-background-secondary)";
              (e.target as HTMLDivElement).style.color = "var(--color-text-primary)";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLDivElement).style.background = "transparent";
              (e.target as HTMLDivElement).style.color = "var(--color-text-secondary)";
            }}
          >
            <svg style={{width: "16px", height: "16px", opacity: 0.7, flexShrink: 0}} viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.92c.04-.34.07-.68.07-1.08s-.03-.74-.07-1.08l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1.08s.03.74.07 1.08l-2.11 1.63c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.58 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.63z"/>
            </svg>
            Settings
          </div>
        </div>

        {/* User Section */}
        <div style={{
          marginTop: "auto",
          padding: "12px 10px",
          borderTop: "0.5px solid var(--color-border-tertiary)"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            padding: "7px 8px",
            borderRadius: "8px",
            cursor: "pointer"
          }}>
            <div style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: "#EEEDFE",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "11px",
              fontWeight: 500,
              color: "#534AB7",
              flexShrink: 0
            }}>
              {user?.name?.split(" ").map(n => n[0]).join("") || "U"}
            </div>
            <div>
              <p style={{fontSize: "13px", fontWeight: 500, color: "var(--color-text-primary)", margin: 0}}>
                {user?.name || "User"}
              </p>
              <span style={{fontSize: "11px", color: "var(--color-text-tertiary)"}}>
                {user?.role || "User"}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            style={{
              width: "100%",
              marginTop: "8px",
              padding: "8px 12px",
              background: "#A32D2D",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 500
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div style={{flex: 1, display: "flex", flexDirection: "column", overflow: "hidden"}}>
        {/* TOPBAR */}
        <div style={{
          background: "var(--color-background-primary)",
          borderBottom: "0.5px solid var(--color-border-tertiary)",
          padding: "0 24px",
          height: "56px",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          flexShrink: 0
        }}>
          <span style={{fontSize: "15px", fontWeight: 500, color: "var(--color-text-primary)"}}>Dashboard</span>
          
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "var(--color-background-secondary)",
            border: "0.5px solid var(--color-border-tertiary)",
            borderRadius: "8px",
            padding: "6px 12px",
            flex: 1,
            maxWidth: "300px",
            marginLeft: "auto"
          }}>
            <svg style={{width: "13px", height: "13px", opacity: 0.4, flexShrink: 0}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: "none",
                background: "transparent",
                outline: "none",
                fontSize: "13px",
                color: "var(--color-text-primary)",
                width: "100%"
              }}
            />
          </div>
          
          <button style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "7px 14px",
            borderRadius: "8px",
            fontSize: "13px",
            fontWeight: 500,
            cursor: "pointer",
            border: "0.5px solid var(--color-border-secondary)",
            background: "transparent",
            color: "var(--color-text-primary)",
            transition: "background 0.12s"
          }}
          onMouseEnter={(e) => (e.target as HTMLButtonElement).style.background = "var(--color-background-secondary)"}
          onMouseLeave={(e) => (e.target as HTMLButtonElement).style.background = "transparent"}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width: "13px", height: "13px"}}>
              <path d="M3 6h18M6 12h12M10 18h4"/>
            </svg>
            Filter
          </button>
          
          {user?.role === "SUPERADMIN" && (
            <button
              onClick={() => document.getElementById("fileInput")?.click()}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 14px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 500,
                cursor: "pointer",
                border: "0.5px solid #534AB7",
                background: "#534AB7",
                color: "white",
                transition: "background 0.12s"
              }}
              onMouseEnter={(e) => (e.target as HTMLButtonElement).style.background = "#3C3489"}
              onMouseLeave={(e) => (e.target as HTMLButtonElement).style.background = "#534AB7"}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" style={{width: "13px", height: "13px"}}>
                <path d="M12 5v14M5 12h14"/>
              </svg>
              Upload
            </button>
          )}
          <input
            id="fileInput"
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={{display: "none"}}
          />
        </div>

        {/* CONTENT */}
        <div style={{flex: 1, overflowY: "auto", padding: "24px"}}>
          {/* UPLOAD SECTION */}
          {user?.role === "SUPERADMIN" && (
            <div style={{
              background: "var(--color-background-primary)",
              border: "0.5px solid var(--color-border-tertiary)",
              borderRadius: "12px",
              padding: "16px",
              marginBottom: "24px"
            }}>
              <div style={{fontSize: "13.5px", fontWeight: 500, color: "var(--color-text-primary)", marginBottom: "12px"}}>
                Upload Document
              </div>
              <div style={{display: "grid", gridTemplateColumns: "1fr auto", gap: "8px", alignItems: "end"}}>
                <input
                  type="text"
                  placeholder="Document Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{
                    padding: "8px 12px",
                    background: "var(--color-background-secondary)",
                    border: "0.5px solid var(--color-border-tertiary)",
                    borderRadius: "8px",
                    fontSize: "13px",
                    color: "var(--color-text-primary)",
                    outline: "none"
                  }}
                />
                <button
                  onClick={createDocument}
                  disabled={!title || !file}
                  style={{
                    padding: "7px 14px",
                    background: !title || !file ? "#999999" : "#534AB7",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: !title || !file ? "not-allowed" : "pointer",
                    fontSize: "13px",
                    fontWeight: 500
                  }}
                >
                  Upload
                </button>
              </div>
              {file && <div style={{fontSize: "12px", color: "var(--color-text-secondary)", marginTop: "8px"}}>
                Selected: {file.name}
              </div>}
            </div>
          )}

          {/* STATS GRID */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: "12px",
            marginBottom: "24px"
          }}>
            {stats.map((stat, idx) => (
              <div
                key={idx}
                style={{
                  background: "var(--color-background-primary)",
                  border: "0.5px solid var(--color-border-tertiary)",
                  borderRadius: "12px",
                  padding: "16px"
                }}
              >
                <div style={{fontSize: "11.5px", color: "var(--color-text-secondary)", marginBottom: "6px"}}>
                  {stat.label}
                </div>
                <div style={{fontSize: "24px", fontWeight: 500, color: "var(--color-text-primary)"}}>
                  {stat.value}
                </div>
                <div style={{fontSize: "11px", color: "var(--color-text-tertiary)", marginTop: "4px", display: "flex", alignItems: "center", gap: "4px"}}>
                  <span style={{width: "6px", height: "6px", borderRadius: "50%", display: "inline-block", background: idx === 0 ? "#639922" : idx === 1 ? "#BA7517" : idx === 2 ? "#3B6D11" : "#534AB7"}}></span>
                  {stat.sub}
                </div>
              </div>
            ))}
          </div>

          {/* DOCUMENTS TABLE */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 280px",
            gap: "16px"
          }}>
            <div style={{
              background: "var(--color-background-primary)",
              border: "0.5px solid var(--color-border-tertiary)",
              borderRadius: "12px"
            }}>
              <div style={{
                padding: "16px 18px 12px",
                borderBottom: "0.5px solid var(--color-border-tertiary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}>
                <span style={{fontSize: "13.5px", fontWeight: 500, color: "var(--color-text-primary)"}}>Recent Documents</span>
                <span style={{fontSize: "12px", color: "#534AB7", cursor: "pointer"}}>View all</span>
              </div>

              <table style={{width: "100%", borderCollapse: "collapse"}}>
                <thead>
                  <tr>
                    <th style={{fontSize: "11px", fontWeight: 500, color: "var(--color-text-tertiary)", textAlign: "left", padding: "10px 18px", borderBottom: "0.5px solid var(--color-border-tertiary)", letterSpacing: "0.04em", textTransform: "uppercase"}}>Name</th>
                    <th style={{fontSize: "11px", fontWeight: 500, color: "var(--color-text-tertiary)", textAlign: "left", padding: "10px 18px", borderBottom: "0.5px solid var(--color-border-tertiary)", letterSpacing: "0.04em", textTransform: "uppercase"}}>Uploaded By</th>
                    <th style={{fontSize: "11px", fontWeight: 500, color: "var(--color-text-tertiary)", textAlign: "left", padding: "10px 18px", borderBottom: "0.5px solid var(--color-border-tertiary)", letterSpacing: "0.04em", textTransform: "uppercase"}}>Date</th>
                    <th style={{fontSize: "11px", fontWeight: 500, color: "var(--color-text-tertiary)", textAlign: "left", padding: "10px 18px", borderBottom: "0.5px solid var(--color-border-tertiary)", letterSpacing: "0.04em", textTransform: "uppercase"}}>Status</th>
                    {user?.role === "SUPERADMIN" || user?.role === "APPROVER" ? (
                      <th style={{fontSize: "11px", fontWeight: 500, color: "var(--color-text-tertiary)", textAlign: "left", padding: "10px 18px", borderBottom: "0.5px solid var(--color-border-tertiary)", letterSpacing: "0.04em", textTransform: "uppercase"}}>Action</th>
                    ) : null}
                  </tr>
                </thead>
                <tbody>
                  {recentDocuments.map((doc) => (
                    <tr key={doc.id} style={{transition: "background 0.12s"}}>
                      <td style={{padding: "11px 18px", fontSize: "13px", color: "var(--color-text-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", verticalAlign: "middle"}}>
                        <div style={{display: "flex", alignItems: "center", gap: "9px"}}>
                          <div style={{width: "28px", height: "28px", background: "#EEEDFE", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0}}>
                            <svg viewBox="0 0 24 24" style={{width: "14px", height: "14px", fill: "#534AB7"}}>
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/>
                            </svg>
                          </div>
                          {doc.title}
                        </div>
                      </td>
                      <td style={{padding: "11px 18px", fontSize: "13px", color: "var(--color-text-secondary)", borderBottom: "0.5px solid var(--color-border-tertiary)", verticalAlign: "middle"}}>
                        {doc.user?.name || "Unknown"}
                      </td>
                      <td style={{padding: "11px 18px", fontSize: "13px", color: "var(--color-text-secondary)", borderBottom: "0.5px solid var(--color-border-tertiary)", verticalAlign: "middle"}}>
                        {new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </td>
                      <td style={{padding: "11px 18px", fontSize: "13px", color: "var(--color-text-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", verticalAlign: "middle"}}>
                        <span style={{
                          display: "inline-flex",
                          alignItems: "center",
                          padding: "3px 9px",
                          borderRadius: "20px",
                          fontSize: "11px",
                          fontWeight: 500,
                          background: doc.status === "PENDING" ? "#FAEEDA" : doc.status === "APPROVED" ? "#EAF3DE" : "#FCEBEB",
                          color: doc.status === "PENDING" ? "#854F0B" : doc.status === "APPROVED" ? "#3B6D11" : "#A32D2D"
                        }}>
                          {doc.status}
                        </span>
                      </td>
                      {(user?.role === "SUPERADMIN" || user?.role === "APPROVER") && (
                        <td style={{padding: "11px 18px", fontSize: "13px", color: "var(--color-text-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", verticalAlign: "middle"}}>
                          <div style={{display: "flex", gap: "4px"}}>
                            {user?.role === "SUPERADMIN" && (
                              <button
                                onClick={() => deleteDocument(doc.id)}
                                style={{
                                  padding: "4px 8px",
                                  background: "#A32D2D",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                  fontSize: "11px",
                                  fontWeight: 500
                                }}
                              >
                                Delete
                              </button>
                            )}
                            {user?.role === "APPROVER" && doc.status === "PENDING" && (
                              <>
                                <button
                                  onClick={() => approveDocument(doc.id)}
                                  style={{
                                    padding: "4px 8px",
                                    background: "#3B6D11",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    fontSize: "11px",
                                    fontWeight: 500
                                  }}
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => rejectDocument(doc.id)}
                                  style={{
                                    padding: "4px 8px",
                                    background: "#A32D2D",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    fontSize: "11px",
                                    fontWeight: 500
                                  }}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* RECENT ACTIVITY */}
            <div style={{
              background: "var(--color-background-primary)",
              border: "0.5px solid var(--color-border-tertiary)",
              borderRadius: "12px"
            }}>
              <div style={{
                padding: "16px 18px 12px",
                borderBottom: "0.5px solid var(--color-border-tertiary)"
              }}>
                <span style={{fontSize: "13.5px", fontWeight: 500, color: "var(--color-text-primary)"}}>Recent Activity</span>
              </div>
              <div style={{padding: "4px 0"}}>
                {documents.slice(0, 5).map((doc, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      gap: "10px",
                      padding: "11px 18px",
                      borderBottom: idx < 4 ? "0.5px solid var(--color-border-tertiary)" : "none",
                      alignItems: "flex-start"
                    }}
                  >
                    <span style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      marginTop: "5px",
                      flexShrink: 0,
                      background: doc.status === "APPROVED" ? "#639922" : doc.status === "PENDING" ? "#534AB7" : "#A32D2D"
                    }}></span>
                    <div>
                      <div style={{fontSize: "12.5px", color: "var(--color-text-secondary)", lineHeight: 1.5}}>
                        <strong style={{color: "var(--color-text-primary)", fontWeight: 500}}>
                          {doc.status === "APPROVED" ? (doc.approvedBy?.name || "Approver") : (doc.user?.name || "User")}
                        </strong>
                        {" "}
                        {doc.status === "APPROVED" ? "approved" : doc.status === "PENDING" ? "uploaded" : "rejected"}
                        {" "}
                        {doc.title}
                      </div>
                      <div style={{fontSize: "11px", color: "var(--color-text-tertiary)", marginTop: "2px"}}>
                        {doc.status === "APPROVED" && doc.approvedAt
                          ? new Date(doc.approvedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                          : new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}