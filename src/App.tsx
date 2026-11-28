import React, { useRef, useState } from "react"
import { getCurrentUser, logoutUser, type User } from "./d3/auth.ts"
import {
  createProject,
  deleteProject,
  getActiveProject,
  listProjects,
  saveCurrentProjectContent,
  setActiveProject,
  type ScriptProject,
} from "./d3/projects.ts"
import { getActiveWorld, setActiveWorld, type WorldState } from "./d3/world.ts"
import { LandingPage } from "./landing/LandingPage.tsx"
import { AuthPage } from "./components/auth/AuthPage.tsx"
import { Dashboard } from "./components/dashboard/Dashboard.tsx"
import { CockpitView } from "./components/cockpit/CockpitView.tsx"
import { NewProjectFlowModal } from "./components/modals/NewProjectFlowModal.tsx"
import { CastWorldModal } from "./components/modals/CastWorldModal.tsx"
import { AdoptScriptModal } from "./components/modals/AdoptScriptModal.tsx"
import { WriteBeatModal } from "./components/modals/WriteBeatModal.tsx"
import { ProfileModal } from "./components/modals/ProfileModal.tsx"
import { SwitchUserModal } from "./components/modals/SwitchUserModal.tsx"
import { SettingsModal } from "./components/modals/SettingsModal.tsx"
import { type CockpitController } from "./cockpit/engine.ts"

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getCurrentUser())
  const [currentView, setCurrentView] = useState<"landing" | "auth" | "dashboard" | "cockpit">(() => {
    if (typeof window !== "undefined" && window.location.hash === "#studio") {
      return getCurrentUser() ? "dashboard" : "auth"
    }
    return "landing"
  })
  const [projects, setProjects] = useState<ScriptProject[]>(() => listProjects())
  const [activeProject, setActiveProjectState] = useState<ScriptProject>(() => getActiveProject())
  const [saveIndicatorText, setSaveIndicatorText] = useState("")

  // Modals state
  const [isFlowModalOpen, setIsFlowModalOpen] = useState(false)
  const [castWorldState, setCastWorldState] = useState<{
    isOpen: boolean
    mode: "edit" | "new_project"
    autoAddChar: boolean
  }>({ isOpen: false, mode: "edit", autoAddChar: false })
  const [adoptState, setAdoptState] = useState<{
    isOpen: boolean
    mode: "adopt" | "new_project"
  }>({ isOpen: false, mode: "new_project" })
  const [isWriteBeatModalOpen, setIsWriteBeatModalOpen] = useState(false)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false)
  const [isSwitchUserModalOpen, setIsSwitchUserModalOpen] = useState(false)

  const cockpitControllerRef = useRef<CockpitController | null>(null)

  const refreshProjectsList = () => {
    setProjects(listProjects())
  }

  // Auth actions
  const handleLogin = (user: User) => {
    setCurrentUser(user)
    setCurrentView("dashboard")
    refreshProjectsList()
  }

  const handleLogout = () => {
    logoutUser()
    setCurrentUser(null)
    setCurrentView("auth")
  }

  // Navigation actions
  const handleOpenProject = (project: ScriptProject) => {
    const updated = setActiveProject(project.id)
    setActiveProjectState(updated)
    setCurrentView("cockpit")
    cockpitControllerRef.current?.loadProject(updated)
  }

  const handleDeleteProject = (projectId: string) => {
    deleteProject(projectId)
    refreshProjectsList()
  }

  // New Project Flow handlers
  const handleSelectCastWorldFromFlow = () => {
    setCastWorldState({ isOpen: true, mode: "new_project", autoAddChar: false })
  }

  const handleSelectAdoptFromFlow = () => {
    setAdoptState({ isOpen: true, mode: "new_project" })
  }

  // Cast & World apply handler
  const handleApplyCastWorld = (world: WorldState, mode: "edit" | "new_project") => {
    setActiveWorld(world)
    if (mode === "new_project") {
      const initialScript = `${world.slugline}\n\nAction begins here.\n\n`
      const newProj = createProject(
        world.title || "Untitled Screenplay",
        "Original screenplay created in D3 Cast & World Lab",
        world.slugline,
        initialScript,
        world,
      )
      refreshProjectsList()
      handleOpenProject(newProj)
    } else {
      saveCurrentProjectContent(activeProject.scriptText, world)
      setActiveProjectState({ ...activeProject, world, slugline: world.slugline })
      cockpitControllerRef.current?.refreshWorld()
      refreshProjectsList()
    }
  }

  // Script Adopted handler
  const handleScriptAdopted = (
    scriptText: string,
    world: WorldState,
    defaultTitle?: string,
  ) => {
    setActiveWorld(world)
    if (adoptState.mode === "new_project") {
      const newProj = createProject(
        world.title || defaultTitle || "Adopted Screenplay",
        "Adopted screenplay draft",
        world.slugline || defaultTitle || "INT. SCENE - NIGHT",
        scriptText,
        world,
      )
      refreshProjectsList()
      handleOpenProject(newProj)
    } else {
      saveCurrentProjectContent(scriptText, world)
      setActiveProjectState({
        ...activeProject,
        scriptText,
        world,
        slugline: world.slugline,
      })
      cockpitControllerRef.current?.loadProject({
        ...activeProject,
        scriptText,
        world,
      })
      refreshProjectsList()
    }
  }

  // Beat insertion handler
  const handleInsertBeat = (beatText: string, placement: "cursor" | "end") => {
    cockpitControllerRef.current?.writeBeat(beatText, placement)
  }

  const handleProjectUpdated = (scriptText: string) => {
    setActiveProjectState((prev) => ({
      ...prev,
      scriptText,
    }))
    refreshProjectsList()
  }

  return (
    <div className="d3-app-root">
      {/* 0. Cinematic Interactive Landing Page */}
      {currentView === "landing" && (
        <LandingPage
          onEnterStudio={() => {
            if (currentUser) {
              setCurrentView("dashboard")
            } else {
              setCurrentView("auth")
            }
          }}
        />
      )}

      {/* 1. Dedicated Auth Page */}
      {currentView === "auth" && (
        <AuthPage
          onLogin={handleLogin}
          onBackToLanding={() => setCurrentView("landing")}
        />
      )}

      {/* 2. Main Projects Dashboard Hub */}
      {currentView === "dashboard" && currentUser && (
        <Dashboard
          user={currentUser}
          projects={projects}
          onOpenProject={handleOpenProject}
          onDeleteProject={handleDeleteProject}
          onOpenNewProjectFlow={() => setIsFlowModalOpen(true)}
          onOpenCastWorld={() =>
            setCastWorldState({ isOpen: true, mode: "edit", autoAddChar: false })
          }
          onOpenProfile={() => setIsProfileModalOpen(true)}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onOpenSwitchUser={() => setIsSwitchUserModalOpen(true)}
          onLogout={handleLogout}
          onBackToLanding={() => setCurrentView("landing")}
        />
      )}

      {/* 3. Screenplay Steering Cockpit */}
      {currentView === "cockpit" && (
        <CockpitView
          project={activeProject}
          saveIndicatorText={saveIndicatorText}
          onSaveIndicator={setSaveIndicatorText}
          onProjectUpdated={handleProjectUpdated}
          onBackToDashboard={() => setCurrentView("dashboard")}
          onOpenCastWorld={() =>
            setCastWorldState({ isOpen: true, mode: "edit", autoAddChar: false })
          }
          onAddCharacter={() =>
            setCastWorldState({ isOpen: true, mode: "edit", autoAddChar: true })
          }
          onOpenWriteBeat={() => setIsWriteBeatModalOpen(true)}
          onEngineReady={(ctrl) => {
            cockpitControllerRef.current = ctrl
          }}
        />
      )}

      {/* MODALS */}
      <NewProjectFlowModal
        isOpen={isFlowModalOpen}
        onClose={() => setIsFlowModalOpen(false)}
        onSelectCastWorld={handleSelectCastWorldFromFlow}
        onSelectAdopt={handleSelectAdoptFromFlow}
      />

      <CastWorldModal
        isOpen={castWorldState.isOpen}
        onClose={() =>
          setCastWorldState((prev) => ({ ...prev, isOpen: false }))
        }
        mode={castWorldState.mode}
        autoAddChar={castWorldState.autoAddChar}
        initialWorld={activeProject.world || getActiveWorld()}
        onApply={handleApplyCastWorld}
      />

      <AdoptScriptModal
        isOpen={adoptState.isOpen}
        onClose={() => setAdoptState((prev) => ({ ...prev, isOpen: false }))}
        mode={adoptState.mode}
        onAdopted={handleScriptAdopted}
      />

      <WriteBeatModal
        isOpen={isWriteBeatModalOpen}
        onClose={() => setIsWriteBeatModalOpen(false)}
        world={activeProject.world || getActiveWorld()}
        onInsertBeat={handleInsertBeat}
      />

      {currentUser && (
        <ProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          user={currentUser}
          onProfileUpdated={(updated) => {
            setCurrentUser(updated)
            refreshProjectsList()
          }}
        />
      )}

      <SwitchUserModal
        isOpen={isSwitchUserModalOpen}
        onClose={() => setIsSwitchUserModalOpen(false)}
        currentUser={
          currentUser || {
            id: "",
            username: "",
            displayName: "",
            role: "",
            avatarColor: "",
            createdAt: Date.now(),
          }
        }
        onSwitchUser={(u) => {
          setCurrentUser(u)
          refreshProjectsList()
        }}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </div>
  )
}
