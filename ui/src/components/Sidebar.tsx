import { useState } from 'react';
import type { Chat, Project } from '../types/chat';
import { ContextMenu } from './ContextMenu';

interface SidebarProps {
  chats: Chat[];
  projects: Project[];
  currentChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onCreateProject: (name: string) => void;
  onAddChatToProject: (chatId: string, projectId: string) => void;
  onRemoveChatFromProject: (chatId: string, projectId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onRenameChat: (chatId: string, newTitle: string) => void;
  onDeleteProject: (projectId: string) => void;
  onRenameProject: (projectId: string, newName: string) => void;
  onOpenSettings: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

interface ContextMenuState {
  x: number;
  y: number;
  type: 'chat' | 'project';
  targetId: string;
  projectId?: string;
}

// Pridaj tento interface pre menu options
interface MenuOption {
  label: string;
  onClick: () => void;
  danger?: boolean;
}

export function Sidebar({
  chats,
  projects,
  currentChatId,
  onSelectChat,
  onNewChat,
  onCreateProject,
  onAddChatToProject,
  onRemoveChatFromProject,
  onDeleteChat,
  onRenameChat,
  onDeleteProject,
  onRenameProject,
  onOpenSettings,
  isOpen,
  onToggle,
}: SidebarProps) {
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const handleCreateProject = () => {
    if (newProjectName.trim()) {
      onCreateProject(newProjectName.trim());
      setNewProjectName('');
      setIsCreatingProject(false);
    }
  };

  const toggleProject = (projectId: string) => {
    setExpandedProjects((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) {
        next.delete(projectId);
      } else {
        next.add(projectId);
      }
      return next;
    });
  };

  const handleChatContextMenu = (e: React.MouseEvent, chatId: string, projectId?: string) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      type: 'chat',
      targetId: chatId,
      projectId,
    });
  };

  const handleProjectContextMenu = (e: React.MouseEvent, projectId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      type: 'project',
      targetId: projectId,
    });
  };

  const handleRename = (id: string, currentName: string) => {
    setRenamingId(id);
    setRenameValue(currentName);
  };

  const confirmRename = (type: 'chat' | 'project') => {
    if (renameValue.trim() && renamingId) {
      if (type === 'chat') {
        onRenameChat(renamingId, renameValue.trim());
      } else {
        onRenameProject(renamingId, renameValue.trim());
      }
      setRenamingId(null);
      setRenameValue('');
    }
  };

  const getChatContextMenuOptions = (chatId: string, projectId?: string): MenuOption[] => {
    const options: MenuOption[] = [
      {
        label: '✏️ Premenovať',
        onClick: () => {
          const chat = chats.find((c) => c.id === chatId);
          if (chat) handleRename(chatId, chat.title);
        },
      },
    ];

    if (projectId) {
      options.push({
        label: '📤 Odstrániť z projektu',
        onClick: () => onRemoveChatFromProject(chatId, projectId),
      });
    } else {
      const availableProjects = projects.filter((p) => !p.chatIds.includes(chatId));
      if (availableProjects.length > 0) {
        availableProjects.forEach((project) => {
          options.push({
            label: `📁 Pridať do "${project.name}"`,
            onClick: () => onAddChatToProject(chatId, project.id),
          });
        });
      }
    }

    options.push({
      label: '🗑️ Zmazať chat',
      onClick: () => onDeleteChat(chatId),
      danger: true,
    });

    return options;
  };

  const getProjectContextMenuOptions = (projectId: string): MenuOption[] => [
    {
      label: '✏️ Premenovať projekt',
      onClick: () => {
        const project = projects.find((p) => p.id === projectId);
        if (project) handleRename(projectId, project.name);
      },
    },
    {
      label: '🗑️ Zmazať projekt',
      onClick: () => onDeleteProject(projectId),
      danger: true,
    },
  ];

  const unassignedChats = chats.filter(
    (chat) => !projects.some((project) => project.chatIds.includes(chat.id))
  );

  return (
    <>
      {isOpen && (
        <div
          onClick={onToggle}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 40,
            display: window.innerWidth < 768 ? 'block' : 'none',
          }}
        />
      )}

      <div
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          width: '280px',
          backgroundColor: '#1a1a1a',
          color: 'white',
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease',
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid #333',
        }}
      >
        <div style={{ padding: '20px', borderBottom: '1px solid #333' }}>
          <h2 style={{ margin: '0 0 16px 0', fontSize: '20px', fontWeight: '700' }}>RAVAN</h2>
         <button
          onClick={onNewChat}
          style={{
            width: '100%',
            padding: '14px 18px',
            backgroundColor: 'white',
            color: 'black',
            border: '2px solid transparent',
            backgroundImage: 'linear-gradient(white, white), linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            backgroundOrigin: 'border-box',
            backgroundClip: 'padding-box, border-box',
            borderRadius: '10px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
          }}
        >
          + Nový chat
        </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '12px', paddingBottom: '150px' }}>
          <div style={{ marginBottom: '24px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
                padding: '0 8px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '12px', fontWeight: '600', color: '#888' }}>
                PROJEKTY
              </h3>
              <button
                onClick={() => setIsCreatingProject(true)}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#888',
                  cursor: 'pointer',
                  fontSize: '16px',
                  padding: '4px',
                }}
              >
                +
              </button>
            </div>

            {isCreatingProject && (
              <div style={{ marginBottom: '12px', padding: '0 8px' }}>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleCreateProject()}
                  placeholder="Názov projektu..."
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '8px',
                    backgroundColor: '#2a2a2a',
                    border: '1px solid #444',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '14px',
                  }}
                />
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button
                    onClick={handleCreateProject}
                    style={{
                      flex: 1,
                      padding: '6px',
                      backgroundColor: 'white',
                      color: '#1a1a1a',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    Vytvoriť
                  </button>
                  <button
                    onClick={() => {
                      setIsCreatingProject(false);
                      setNewProjectName('');
                    }}
                    style={{
                      flex: 1,
                      padding: '6px',
                      backgroundColor: '#2a2a2a',
                      color: '#888',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    Zrušiť
                  </button>
                </div>
              </div>
            )}

            {projects.map((project) => (
              <div key={project.id} style={{ marginBottom: '8px' }}>
                {renamingId === project.id ? (
                  <input
                    type="text"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && confirmRename('project')}
                    onBlur={() => confirmRename('project')}
                    autoFocus
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      backgroundColor: '#2a2a2a',
                      border: '1px solid #444',
                      borderRadius: '8px',
                      color: 'white',
                      fontSize: '14px',
                    }}
                  />
                ) : (
                  <div
                    onClick={() => toggleProject(project.id)}
                    onContextMenu={(e) => handleProjectContextMenu(e, project.id)}
                    style={{
                      padding: '10px 12px',
                      backgroundColor: '#2a2a2a',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>{expandedProjects.has(project.id) ? '📂' : '📁'}</span>
                      <span style={{ fontSize: '14px', fontWeight: '500' }}>{project.name}</span>
                    </div>
                    <span style={{ fontSize: '12px', color: '#666' }}>
                      {project.chatIds.length}
                    </span>
                  </div>
                )}

                {expandedProjects.has(project.id) && (
                  <div style={{ marginLeft: '20px', marginTop: '8px' }}>
                    {project.chatIds.map((chatId) => {
                      const chat = chats.find((c) => c.id === chatId);
                      if (!chat) return null;

                      if (renamingId === chatId) {
                        return (
                          <input
                            key={chatId}
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && confirmRename('chat')}
                            onBlur={() => confirmRename('chat')}
                            autoFocus
                            style={{
                              width: '100%',
                              padding: '8px 12px',
                              marginBottom: '4px',
                              backgroundColor: '#2a2a2a',
                              border: '1px solid #444',
                              borderRadius: '6px',
                              color: 'white',
                              fontSize: '13px',
                            }}
                          />
                        );
                      }

                      return (
                        <div
                          key={chat.id}
                          onClick={() => onSelectChat(chat.id)}
                          onContextMenu={(e) => handleChatContextMenu(e, chat.id, project.id)}
                          style={{
                            padding: '8px 12px',
                            marginBottom: '4px',
                            borderRadius: '6px',
                            backgroundColor: currentChatId === chat.id ? '#444' : 'transparent',
                            cursor: 'pointer',
                            fontSize: '13px',
                          }}
                        >
                          {chat.title}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {unassignedChats.length > 0 && (
            <div>
              <h3
                style={{
                  margin: '0 0 12px 0',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#888',
                  padding: '0 8px',
                }}
              >
                CHATY
              </h3>
              {unassignedChats.map((chat) => {
                if (renamingId === chat.id) {
                  return (
                    <input
                      key={chat.id}
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && confirmRename('chat')}
                      onBlur={() => confirmRename('chat')}
                      autoFocus
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        marginBottom: '4px',
                        backgroundColor: '#2a2a2a',
                        border: '1px solid #444',
                        borderRadius: '8px',
                        color: 'white',
                        fontSize: '14px',
                      }}
                    />
                  );
                }

                return (
                  <div
                    key={chat.id}
                    onClick={() => onSelectChat(chat.id)}
                    onContextMenu={(e) => handleChatContextMenu(e, chat.id)}
                    style={{
                      padding: '10px 12px',
                      marginBottom: '4px',
                      borderRadius: '8px',
                      backgroundColor: currentChatId === chat.id ? '#444' : 'transparent',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                    onMouseEnter={(e) => {
                      if (currentChatId !== chat.id) {
                        e.currentTarget.style.backgroundColor = '#2a2a2a';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentChatId !== chat.id) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    {chat.title}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '16px',
            borderTop: '1px solid #333',
            backgroundColor: '#1a1a1a',
          }}
        >
          <button
            onClick={onOpenSettings}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#2a2a2a',
              border: '1px solid #333',
              borderRadius: '8px',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#333')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2a2a2a')}
          >
            ⚙️ Nastavenia
          </button>
        </div>
      </div>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          options={
            contextMenu.type === 'chat'
              ? getChatContextMenuOptions(contextMenu.targetId, contextMenu.projectId)
              : getProjectContextMenuOptions(contextMenu.targetId)
          }
          onClose={() => setContextMenu(null)}
        />
      )}
    </>
  );
}