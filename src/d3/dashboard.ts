import "./dashboard.css"
import {
  createUser,
  getCurrentUser,
  listUsers,
  loginByUsername,
  loginUser,
  logoutUser,
  updateUserProfile,
} from "./auth.ts"
import {
  deleteProject,
  exportProjectAsFile,
  formatProjectDate,
  getActiveProject,
  searchProjects,
  setActiveProject,
  type ScriptProject,
} from "./projects.ts"

export type DashboardCallbacks = {
  onOpenProject: (project: ScriptProject) => void
  onWorldChanged: () => void
  onOpenCastWorld: () => void
  onCreateWithCastWorld: () => void
  onCreateWithAdopt: () => void
}

export function initDashboard(callbacks: DashboardCallbacks) {
  // Views
  const authPage = document.getElementById("cx-auth-page")!
  const dashboardView = document.getElementById("cx-dashboard-view")!
  const cockpitView = document.getElementById("cx-cockpit-view")!

  // Auth Page Elements
  const authQuickUsers = document.getElementById("cx-auth-quick-users")!
  const authLoginForm = document.getElementById("cx-auth-login-form") as HTMLFormElement
  const authUsernameInput = document.getElementById("cx-auth-username-input") as HTMLInputElement

  // Dashboard Navbar Elements
  const searchInput = document.getElementById("cx-search-input") as HTMLInputElement
  const settingsBtn = document.getElementById("cx-settings-btn")!
  const profileBtn = document.getElementById("cx-profile-btn")!
  const profileDropdown = document.getElementById("cx-profile-dropdown")!

  // Profile avatar & username labels
  const userAvatarBadge = document.getElementById("cx-user-avatar-badge")!
  const userNameLabel = document.getElementById("cx-user-name-label")!
  const heroUsername = document.getElementById("cx-hero-username")!

  // Dropdown items
  const dropAvatar = document.getElementById("cx-drop-avatar")!
  const dropName = document.getElementById("cx-drop-name")!
  const dropHandle = document.getElementById("cx-drop-handle")!
  const dropRole = document.getElementById("cx-drop-role")!
  const menuProfileBtn = document.getElementById("cx-menu-profile-btn")!
  const menuSettingsBtn = document.getElementById("cx-menu-settings-btn")!
  const menuSwitchBtn = document.getElementById("cx-menu-switch-btn")!
  const menuLogoutBtn = document.getElementById("cx-menu-logout-btn")!

  // Hero actions
  const joinRoomBtn = document.getElementById("cx-join-room-btn")!
  const newProjectBtn = document.getElementById("cx-new-project-btn")!

  // Projects Grid & Count
  const projectsGrid = document.getElementById("cx-projects-grid")!
  const projectsCountBadge = document.getElementById("cx-projects-count-badge")!

  // Cockpit topbar
  const cockpitBackBtn = document.getElementById("cockpit-back-btn")
  const cockpitTitleLabel = document.getElementById("cockpit-title-label")
  const cockpitSluglineLabel = document.getElementById("cockpit-slugline-label")
  const cockpitD3Btn = document.getElementById("cockpit-d3-btn")
  const cockpitExportBtn = document.getElementById("cockpit-export-btn")

  // Modals
  const profileDialog = document.getElementById("cx-profile-dialog") as HTMLDialogElement
  const settingsDialog = document.getElementById("cx-settings-dialog") as HTMLDialogElement
  const switchUserDialog = document.getElementById("cx-switch-user-dialog") as HTMLDialogElement
  const flowDialog = document.getElementById("cx-new-project-flow-dialog") as HTMLDialogElement
  const flowBtnCastWorld = document.getElementById("flow-btn-cast-world")!
  const flowBtnAdopt = document.getElementById("flow-btn-adopt-script")!

  let currentSearchQuery = ""

  // --------------------------------------------------------------------------
  // Navigation: Show Auth vs Dashboard vs Cockpit
  // --------------------------------------------------------------------------
  function showDashboard() {
    delete document.documentElement.dataset.cursor
    const user = getCurrentUser()

    if (!user) {
      // Show dedicated Auth page only
      authPage.removeAttribute("hidden")
      dashboardView.setAttribute("hidden", "true")
      cockpitView.setAttribute("hidden", "true")
      renderAuthUsers()
      return
    }

    // Show Dashboard
    authPage.setAttribute("hidden", "true")
    cockpitView.setAttribute("hidden", "true")
    dashboardView.removeAttribute("hidden")
    refreshDashboard()
  }

  function showCockpit(project: ScriptProject) {
    authPage.setAttribute("hidden", "true")
    dashboardView.setAttribute("hidden", "true")
    cockpitView.removeAttribute("hidden")

    if (cockpitTitleLabel) cockpitTitleLabel.textContent = project.title
    if (cockpitSluglineLabel) cockpitSluglineLabel.textContent = project.slugline

    // Notify parent to load script text and refresh viewport
    callbacks.onOpenProject(project)
  }

  // --------------------------------------------------------------------------
  // Render Auth Users List on Dedicated Login Page
  // --------------------------------------------------------------------------
  function renderAuthUsers() {
    const users = listUsers()
    authQuickUsers.innerHTML = ""

    for (const u of users) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "cx-quick-user-btn"
      btn.innerHTML = `
        <span class="cx-avatar" style="background-color: ${u.avatarColor};">${u.displayName.slice(0, 1).toUpperCase()}</span>
        <div class="cx-quick-user-meta">
          <span class="cx-quick-title">${escapeHtml(u.displayName)}</span>
          <span class="cx-quick-sub">@${escapeHtml(u.username)} &bull; ${escapeHtml(u.role)}</span>
        </div>
        <span class="cx-quick-arrow">&rarr;</span>
      `
      btn.addEventListener("click", () => {
        loginUser(u.id)
        showDashboard()
      })
      authQuickUsers.appendChild(btn)
    }
  }

  authLoginForm.addEventListener("submit", (e) => {
    e.preventDefault()
    const username = authUsernameInput.value.trim()
    if (!username) return
    loginByUsername(username)
    authUsernameInput.value = ""
    showDashboard()
  })

  // --------------------------------------------------------------------------
  // Profile Dropdown Toggle
  // --------------------------------------------------------------------------
  profileBtn.addEventListener("click", (e) => {
    e.stopPropagation()
    const isHidden = profileDropdown.hasAttribute("hidden")
    if (isHidden) {
      updateProfileDropdownInfo()
      profileDropdown.removeAttribute("hidden")
    } else {
      profileDropdown.setAttribute("hidden", "true")
    }
  })

  document.addEventListener("click", (e) => {
    if (!profileDropdown.contains(e.target as Node) && !profileBtn.contains(e.target as Node)) {
      profileDropdown.setAttribute("hidden", "true")
    }
  })

  function updateProfileDropdownInfo() {
    const user = getCurrentUser()
    if (!user) return
    dropAvatar.textContent = user.displayName.slice(0, 1).toUpperCase()
    dropAvatar.style.backgroundColor = user.avatarColor
    dropName.textContent = user.displayName
    dropHandle.textContent = `@${user.username}`
    dropRole.textContent = user.role
  }

  // --------------------------------------------------------------------------
  // Search Projects
  // --------------------------------------------------------------------------
  searchInput.addEventListener("input", () => {
    currentSearchQuery = searchInput.value
    renderProjectsList()
  })

  // --------------------------------------------------------------------------
  // Hero Actions
  // --------------------------------------------------------------------------
  joinRoomBtn.addEventListener("click", () => {
    callbacks.onOpenCastWorld()
  })

  newProjectBtn.addEventListener("click", () => {
    openNewProjectModal()
  })

  // --------------------------------------------------------------------------
  // Cockpit Topbar Controls
  // --------------------------------------------------------------------------
  if (cockpitBackBtn) {
    cockpitBackBtn.addEventListener("click", () => {
      showDashboard()
    })
  }

  if (cockpitD3Btn) {
    cockpitD3Btn.addEventListener("click", () => {
      callbacks.onOpenCastWorld()
    })
  }

  if (cockpitExportBtn) {
    cockpitExportBtn.addEventListener("click", () => {
      const activeProj = getActiveProject()
      exportProjectAsFile(activeProj, "fountain")
    })
  }

  // --------------------------------------------------------------------------
  // Dropdown Menu Items
  // --------------------------------------------------------------------------
  menuProfileBtn.addEventListener("click", () => {
    profileDropdown.setAttribute("hidden", "true")
    openProfileModal()
  })

  menuSettingsBtn.addEventListener("click", () => {
    profileDropdown.setAttribute("hidden", "true")
    settingsDialog.showModal()
  })

  settingsBtn.addEventListener("click", () => {
    settingsDialog.showModal()
  })

  menuSwitchBtn.addEventListener("click", () => {
    profileDropdown.setAttribute("hidden", "true")
    openSwitchUserModal()
  })

  menuLogoutBtn.addEventListener("click", () => {
    profileDropdown.setAttribute("hidden", "true")
    logoutUser()
    showDashboard() // transitions directly to dedicated auth page
  })

  // --------------------------------------------------------------------------
  // Render Screenplays Grid
  // --------------------------------------------------------------------------
  function renderProjectsList() {
    const user = getCurrentUser()
    if (!user) return

    const projects = searchProjects(currentSearchQuery, user.id)
    projectsCountBadge.textContent = `${projects.length} screenplay${projects.length === 1 ? "" : "s"}`
    projectsGrid.innerHTML = ""

    if (projects.length === 0) {
      const empty = document.createElement("div")
      empty.className = "cx-empty-state"
      empty.textContent = currentSearchQuery
        ? `No screenplays found matching "${currentSearchQuery}"`
        : "No screenplays found. Click + New Screenplay to create your first script."
      projectsGrid.appendChild(empty)
      return
    }

    for (const project of projects) {
      const card = document.createElement("div")
      card.className = "cx-project-card"
      card.dataset.projectId = project.id

      const formattedDate = formatProjectDate(project.createdAt)
      const desc = project.description?.trim() || "No logline provided"
      const slug = project.slugline || "INT. SCENE - NIGHT"
      const castCount = Object.keys(project.world?.characters ?? {}).length

      card.innerHTML = `
        <div class="cx-card-top">
          <svg class="cx-card-script-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <line x1="10" y1="9" x2="8" y2="9"></line>
          </svg>
          ${
            projects.length > 1
              ? `<button type="button" class="cx-card-del-btn" title="Delete Screenplay">✕</button>`
              : ""
          }
        </div>
        <div class="cx-card-title">${escapeHtml(project.title)}</div>
        <div class="cx-card-desc">${escapeHtml(desc)}</div>
        <div class="cx-card-slugline">${escapeHtml(slug)}</div>
        <div class="cx-card-footer">
          <div class="cx-card-stats">
            <span>${project.wordCount} words</span>
            <span>&bull;</span>
            <span>${castCount} cast</span>
          </div>
          <div class="cx-card-date">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <span>${formattedDate}</span>
          </div>
        </div>
      `

      // Click card to open in cockpit
      card.addEventListener("click", (e) => {
        if ((e.target as HTMLElement).closest(".cx-card-del-btn")) return
        const activeProj = setActiveProject(project.id)
        showCockpit(activeProj)
      })

      // Delete project
      const delBtn = card.querySelector<HTMLButtonElement>(".cx-card-del-btn")
      if (delBtn) {
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation()
          if (confirm(`Delete screenplay "${project.title}"?`)) {
            deleteProject(project.id)
            renderProjectsList()
          }
        })
      }

      projectsGrid.appendChild(card)
    }
  }

  // --------------------------------------------------------------------------
  // Refresh Full Dashboard
  // --------------------------------------------------------------------------
  function refreshDashboard() {
    delete document.documentElement.dataset.cursor
    const user = getCurrentUser()
    if (!user) {
      showDashboard()
      return
    }

    // Update Navbar user badge
    const initial = user.displayName.slice(0, 1).toUpperCase()
    userAvatarBadge.textContent = initial
    userAvatarBadge.style.backgroundColor = user.avatarColor
    userNameLabel.textContent = user.username

    // Update Hero username
    heroUsername.textContent = user.displayName || user.username

    // Render screenplays
    renderProjectsList()
  }

  // --------------------------------------------------------------------------
  // New Screenplay Guided Flow
  // --------------------------------------------------------------------------
  function openNewProjectModal() {
    flowDialog.showModal()
  }

  flowBtnCastWorld.addEventListener("click", () => {
    flowDialog.close()
    callbacks.onCreateWithCastWorld()
  })

  flowBtnAdopt.addEventListener("click", () => {
    flowDialog.close()
    callbacks.onCreateWithAdopt()
  })

  // --------------------------------------------------------------------------
  // Profile Settings Modal
  // --------------------------------------------------------------------------
  function openProfileModal() {
    const user = getCurrentUser()
    if (!user) return

    const nameInput = profileDialog.querySelector<HTMLInputElement>("#cx-prof-display-name")!
    const roleInput = profileDialog.querySelector<HTMLInputElement>("#cx-prof-role")!
    const swatchesContainer = profileDialog.querySelector<HTMLDivElement>("#cx-prof-colors")!

    nameInput.value = user.displayName
    roleInput.value = user.role

    const colors = ["#ff5a1f", "#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ec4899", "#ef4444", "#4b5563"]
    swatchesContainer.innerHTML = ""
    let selectedColor = user.avatarColor

    colors.forEach((c) => {
      const swatch = document.createElement("div")
      swatch.className = `cx-color-swatch ${c === selectedColor ? "active" : ""}`
      swatch.style.backgroundColor = c
      swatch.addEventListener("click", () => {
        selectedColor = c
        swatchesContainer.querySelectorAll(".cx-color-swatch").forEach((s) => s.classList.remove("active"))
        swatch.classList.add("active")
      })
      swatchesContainer.appendChild(swatch)
    })

    const saveBtn = profileDialog.querySelector<HTMLButtonElement>("#cx-prof-save-btn")!
    saveBtn.onclick = () => {
      updateUserProfile(user.id, {
        displayName: nameInput.value.trim() || user.username,
        role: roleInput.value.trim() || "Lead Screenwriter",
        avatarColor: selectedColor,
      })
      profileDialog.close()
      refreshDashboard()
    }

    profileDialog.showModal()
  }

  // --------------------------------------------------------------------------
  // Switch User Modal
  // --------------------------------------------------------------------------
  function openSwitchUserModal() {
    const usersList = switchUserDialog.querySelector<HTMLDivElement>("#cx-users-list")!
    const users = listUsers()
    const current = getCurrentUser()
    usersList.innerHTML = ""

    for (const u of users) {
      const isCurrent = current && u.id === current.id
      const row = document.createElement("div")
      row.className = "cx-quick-user-btn"
      row.style.marginBottom = "8px"
      row.innerHTML = `
        <span class="cx-avatar" style="background-color: ${u.avatarColor};">${u.displayName.slice(0, 1).toUpperCase()}</span>
        <div class="cx-quick-user-meta">
          <span class="cx-quick-title">${escapeHtml(u.displayName)} (@${escapeHtml(u.username)})</span>
          <span class="cx-quick-sub">${escapeHtml(u.role)}</span>
        </div>
        <span style="color: ${isCurrent ? "var(--cx-accent)" : "inherit"}; font-size: 12px;">${isCurrent ? "Active" : "Switch"}</span>
      `
      row.addEventListener("click", () => {
        loginUser(u.id)
        switchUserDialog.close()
        refreshDashboard()
      })
      usersList.appendChild(row)
    }

    const newUserForm = switchUserDialog.querySelector<HTMLFormElement>("#cx-new-user-form")!
    newUserForm.onsubmit = (e) => {
      e.preventDefault()
      const nameInput = switchUserDialog.querySelector<HTMLInputElement>("#cx-new-user-input")!
      const val = nameInput.value.trim()
      if (val) {
        createUser(val.toLowerCase().replace(/[^a-z0-9]/g, "_"), val, "Screenwriter")
        nameInput.value = ""
        switchUserDialog.close()
        refreshDashboard()
      }
    }

    switchUserDialog.showModal()
  }

  // Close buttons for modals
  document.querySelectorAll<HTMLButtonElement>(".cx-modal-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dialog = btn.closest("dialog")
      if (dialog) dialog.close()
    })
  })

  // Start with Dashboard open
  showDashboard()

  return {
    showDashboard,
    showCockpit,
    refreshDashboard,
  }
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}
