
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getSession,
  logout,
  readStore,
  saveStore,
  DemoUser,
  Enquiry,
} from "../../lib/demo";

type BrokerUser = DemoUser & {
  company?: string;
  location?: string;
  experience?: string;
  address?: string;
};

const emptyBroker = {
  name: "",
  email: "",
  phone: "",
  company: "",
  location: "",
  experience: "",
  address: "",
  password: "",
};

export default function Admin() {
  const router = useRouter();

  const [tab, setTab] = useState("Overview");
  const [users, setUsers] = useState<BrokerUser[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [ready, setReady] = useState(false);

  const [brokerForm, setBrokerForm] = useState(emptyBroker);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [brokerSearch, setBrokerSearch] = useState("");

  function refresh() {
    setUsers(readStore<BrokerUser[]>("rep_users", []));
    setEnquiries(readStore<Enquiry[]>("rep_enquiries", []));
    setProjects(readStore<any[]>("rep_projects", []));
  }

  useEffect(() => {
    const session = getSession();

    if (!session || session.role !== "admin") {
      router.replace("/auth");
      return;
    }

    refresh();
    setReady(true);
  }, [router]);

  function updateUsers(updated: BrokerUser[]) {
    saveStore("rep_users", updated);
    setUsers(updated);
  }

  // ADD AND EDIT BROKER
  function saveBroker(e: React.FormEvent) {
    e.preventDefault();

    const email = brokerForm.email.trim().toLowerCase();

    const duplicate = users.some(
      (u) =>
        u.email.toLowerCase() === email &&
        u.id !== editingId
    );

    if (duplicate) {
      alert("This email is already registered.");
      return;
    }

    if (editingId) {
      const updated = users.map((u) =>
        u.id === editingId
          ? {
              ...u,
              ...brokerForm,
              email,
              password: brokerForm.password || u.password,
            }
          : u
      );

      updateUsers(updated);
      alert("Broker updated successfully!");
    } else {
      const newBroker: BrokerUser = {
        ...brokerForm,
        email,
        id: Date.now().toString(),
        role: "agent",
        approved: true,
        blocked: false,
      };

      updateUsers([...users, newBroker]);
      alert("Broker added successfully!");
    }

    setBrokerForm(emptyBroker);
    setEditingId(null);
  }

  // EDIT BROKER
  function editBroker(u: BrokerUser) {
    setEditingId(u.id);

    setBrokerForm({
      name: u.name,
      email: u.email,
      phone: u.phone,
      company: u.company || "",
      location: u.location || "",
      experience: u.experience || "",
      address: u.address || "",
      password: "",
    });

    document.getElementById("broker-form")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setBrokerForm(emptyBroker);
  }

  // APPROVE USER
  function approve(id: string) {
    updateUsers(
      users.map((u) =>
        u.id === id ? { ...u, approved: true } : u
      )
    );
  }

  // BLOCK OR UNBLOCK USER
  function toggleBlock(id: string) {
    updateUsers(
      users.map((u) =>
        u.id === id ? { ...u, blocked: !u.blocked } : u
      )
    );
  }

  // DELETE USER OR BROKER
  function deleteUser(id: string) {
    if (!confirm("Are you sure you want to delete this person?")) {
      return;
    }

    updateUsers(users.filter((u) => u.id !== id));

    if (editingId === id) {
      cancelEdit();
    }
  }

  // UPDATE ENQUIRY STATUS
  function updateStatus(id: string, status: string) {
    const updated = enquiries.map((e) =>
      e.id === id ? { ...e, status } : e
    );

    saveStore("rep_enquiries", updated);
    setEnquiries(updated);
  }

  // DELETE ENQUIRY
  function deleteEnquiry(id: string) {
    if (!confirm("Delete this enquiry?")) return;

    const updated = enquiries.filter((e) => e.id !== id);

    saveStore("rep_enquiries", updated);
    setEnquiries(updated);
  }

  // DELETE PROJECT
  function deleteProject(id: string) {
    if (!confirm("Delete this project?")) return;

    const updated = projects.filter(
      (p) => String(p.id) !== id
    );

    saveStore("rep_projects", updated);
    setProjects(updated);
  }

  function signOut() {
    logout();
    router.replace("/auth");
  }

  if (!ready) {
    return <p>Loading Admin Dashboard...</p>;
  }

  const agents = users.filter((u) => u.role === "agent");
  const customers = users.filter((u) => u.role === "customer");
  const pending = agents.filter((u) => !u.approved);

  const filteredAgents = agents.filter((u) =>
    [
      u.name,
      u.email,
      u.phone,
      u.company,
      u.location,
    ]
      .join(" ")
      .toLowerCase()
      .includes(brokerSearch.trim().toLowerCase())
  );

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <h2>RealEstatePro</h2>
        <p>ADMIN PANEL</p>

        {[
          "Overview",
          "Customers",
          "Real Estate Persons",
          "Approvals",
          "Projects",
          "Enquiries",
        ].map((item) => (
          <button
            key={item}
            className={tab === item ? "active" : ""}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}

        <button onClick={() => router.push("/")}>
          View Website
        </button>

        <button onClick={signOut}>
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-content">

        <header className="admin-topbar">
          <h1>{tab}</h1>
          <span>Administrator</span>
        </header>

        {/* OVERVIEW */}
        {tab === "Overview" && (
          <>
            <div className="admin-stats">
              <div>
                <h3>{customers.length}</h3>
                Customers
              </div>

              <div>
                <h3>{agents.length}</h3>
                Real Estate Persons
              </div>

              <div>
                <h3>{pending.length}</h3>
                Pending Approvals
              </div>

              <div>
                <h3>{projects.length}</h3>
                Projects
              </div>

              <div>
                <h3>{enquiries.length}</h3>
                Enquiries
              </div>
            </div>

            <h2>Recent Enquiries</h2>

            {enquiries.slice(-5).reverse().map((e) => (
              <div className="admin-item" key={e.id}>
                <b>{e.name}</b> · {e.phone} · {e.property_type}
                <p>{e.message}</p>
                <small>{e.status}</small>
              </div>
            ))}

            {enquiries.length === 0 && (
              <p>No enquiries received.</p>
            )}
          </>
        )}

        {/* CUSTOMERS */}
        {tab === "Customers" && (
          <>
            <h2>Customer Management</h2>

            {customers.map((u) => (
              <div className="admin-item" key={u.id}>
                <h3>{u.name}</h3>
                <p>Email: {u.email}</p>
                <p>Phone: {u.phone}</p>

                <p>
                  Status: {u.blocked ? "Blocked" : "Active"}
                </p>

                <div className="broker-actions">
                  <button
                    className="broker-block"
                    onClick={() => toggleBlock(u.id)}
                  >
                    {u.blocked ? "Unblock" : "Block"}
                  </button>

                  <button
                    className="broker-delete"
                    onClick={() => deleteUser(u.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {customers.length === 0 && (
              <p>No customers registered.</p>
            )}
          </>
        )}

        {/* REAL ESTATE PERSON MANAGEMENT */}
        {tab === "Real Estate Persons" && (
          <>
            <h2>Real Estate Person Management</h2>

            {/* ADD BROKER FORM */}
            <div className="broker-form-card" id="broker-form">

              <h2>
                {editingId ? "Edit Broker Details" : "+ Add New Broker"}
              </h2>

              <form onSubmit={saveBroker}>

                <div className="broker-form-grid">

                  <div className="broker-field">
                    <label>Broker Name *</label>
                    <input
                      placeholder="Enter full name"
                      value={brokerForm.name}
                      onChange={(e) =>
                        setBrokerForm({
                          ...brokerForm,
                          name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="broker-field">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      placeholder="Enter email address"
                      value={brokerForm.email}
                      onChange={(e) =>
                        setBrokerForm({
                          ...brokerForm,
                          email: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="broker-field">
                    <label>Contact Number *</label>
                    <input
                      type="tel"
                      placeholder="Enter mobile number"
                      value={brokerForm.phone}
                      onChange={(e) =>
                        setBrokerForm({
                          ...brokerForm,
                          phone: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="broker-field">
                    <label>Company / Agency Name</label>
                    <input
                      placeholder="Enter company name"
                      value={brokerForm.company}
                      onChange={(e) =>
                        setBrokerForm({
                          ...brokerForm,
                          company: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="broker-field">
                    <label>Location</label>
                    <input
                      placeholder="Enter city or location"
                      value={brokerForm.location}
                      onChange={(e) =>
                        setBrokerForm({
                          ...brokerForm,
                          location: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="broker-field">
                    <label>Experience (Years)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="Years of experience"
                      value={brokerForm.experience}
                      onChange={(e) =>
                        setBrokerForm({
                          ...brokerForm,
                          experience: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="broker-field">
                    <label>
                      {editingId
                        ? "New Password (Optional)"
                        : "Login Password *"}
                    </label>

                    <input
                      type="password"
                      placeholder={
                        editingId
                          ? "Leave blank to keep password"
                          : "Create broker password"
                      }
                      minLength={6}
                      value={brokerForm.password}
                      onChange={(e) =>
                        setBrokerForm({
                          ...brokerForm,
                          password: e.target.value,
                        })
                      }
                      required={!editingId}
                    />
                  </div>

                </div>

                <div className="broker-field">
                  <label>Office Address</label>

                  <textarea
                    placeholder="Enter complete office address"
                    value={brokerForm.address}
                    onChange={(e) =>
                      setBrokerForm({
                        ...brokerForm,
                        address: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="broker-actions">

                  <button type="submit" className="broker-add">
                    {editingId ? "Update Broker" : "+ Add Broker"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      className="broker-cancel"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </button>
                  )}

                </div>
              </form>
            </div>

            {/* BROKER LIST */}
            <div className="broker-list-card">

              <div className="broker-list-header">
                <h2>Registered Brokers ({agents.length})</h2>

                <input
                  className="broker-search"
                  placeholder="Search name, phone, location..."
                  value={brokerSearch}
                  onChange={(e) =>
                    setBrokerSearch(e.target.value)
                  }
                />
              </div>

              {filteredAgents.length === 0 ? (
                <div className="broker-empty">
                  <h3>No Brokers Found</h3>
                  <p>
                    Add a new broker or change your search.
                  </p>
                </div>
              ) : (
                <div className="broker-table-wrapper">
                  <table className="broker-table">

                    <thead>
                      <tr>
                        <th>S.No</th>
                        <th>Broker Name</th>
                        <th>Contact Details</th>
                        <th>Company</th>
                        <th>Location / Address</th>
                        <th>Experience</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredAgents.map((u, index) => (
                        <tr key={u.id}>

                          <td>{index + 1}</td>
                          <td><b>{u.name}</b></td>

                          <td>
                            <p>{u.phone}</p>
                            <small>{u.email}</small>
                          </td>

                          <td>{u.company || "-"}</td>

                          <td>
                            <p>{u.location || "-"}</p>
                            <small>{u.address || ""}</small>
                          </td>

                          <td>
                            {u.experience
                              ? `${u.experience} Years`
                              : "-"}
                          </td>

                          <td>
                            <span
                              className={
                                u.blocked
                                  ? "broker-status blocked"
                                  : u.approved
                                  ? "broker-status approved"
                                  : "broker-status pending"
                              }
                            >
                              {u.blocked
                                ? "Blocked"
                                : u.approved
                                ? "Active"
                                : "Pending"}
                            </span>
                          </td>

                          <td>
                            <div className="broker-actions">

                              <button
                                className="broker-edit"
                                onClick={() => editBroker(u)}
                              >
                                Edit
                              </button>

                              {!u.approved && (
                                <button
                                  className="broker-approve"
                                  onClick={() => approve(u.id)}
                                >
                                  Approve
                                </button>
                              )}

                              <button
                                className="broker-block"
                                onClick={() => toggleBlock(u.id)}
                              >
                                {u.blocked ? "Unblock" : "Block"}
                              </button>

                              <button
                                className="broker-delete"
                                onClick={() => deleteUser(u.id)}
                              >
                                Delete
                              </button>

                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* APPROVALS */}
        {tab === "Approvals" && (
          <>
            <h2>Pending Registrations</h2>

            {pending.map((u) => (
              <div className="admin-item" key={u.id}>

                <h3>{u.name}</h3>
                <p>Email: {u.email}</p>
                <p>Phone: {u.phone}</p>

                <div className="broker-actions">

                  <button
                    className="broker-approve"
                    onClick={() => approve(u.id)}
                  >
                    Approve
                  </button>

                  <button
                    className="broker-delete"
                    onClick={() => deleteUser(u.id)}
                  >
                    Reject
                  </button>

                </div>
              </div>
            ))}

            {pending.length === 0 && (
              <p>No pending approvals.</p>
            )}
          </>
        )}

        {/* PROJECTS */}
        {tab === "Projects" && (
          <>
            <h2>All Projects</h2>

            {projects.map((p) => (
              <div className="admin-item" key={p.id}>
                <h3>{p.title}</h3>
                <p>Location: {p.location}</p>
                <p>Price: ₹{p.price}</p>

                <button
                  className="broker-delete"
                  onClick={() => deleteProject(String(p.id))}
                >
                  Delete
                </button>
              </div>
            ))}

            {projects.length === 0 && (
              <p>No demo projects saved.</p>
            )}
          </>
        )}

        {/* CUSTOMER ENQUIRIES */}
        {tab === "Enquiries" && (
          <>
            <h2>Customer Enquiries</h2>

            {enquiries.slice().reverse().map((e) => (
              <div className="admin-item" key={e.id}>

                <h3>{e.name}</h3>

                <p>Email: {e.email}</p>
                <p>Phone: {e.phone}</p>
                <p>Property: {e.property_type}</p>
                <p>Message: {e.message}</p>
                <p>Date: {e.date}</p>

                <div className="broker-actions">
                  <label>Status:</label>

                  <select
                    value={e.status}
                    onChange={(event) =>
                      updateStatus(e.id, event.target.value)
                    }
                  >
                    <option>New</option>
                    <option>Contacted</option>
                    <option>Closed</option>
                  </select>

                  <button
                    className="broker-delete"
                    onClick={() => deleteEnquiry(e.id)}
                  >
                    Delete
                  </button>
                </div>

              </div>
            ))}

            {enquiries.length === 0 && (
              <p>No enquiries received.</p>
            )}
          </>
        )}

      </main>
    </div>
  );
}
