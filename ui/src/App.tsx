import { useState, useEffect, useMemo } from 'react';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';
import { Sidebar } from './components/Sidebar';
import { Settings } from './components/Settings';
import { Button } from './components/Button';
import type { Message, Chat, Project } from './types/chat';
import { ChatStatistics } from './components/ChatStatistics';

function App() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const savedChats = localStorage.getItem('radovan-chats');

    if (savedChats) {
      const parsed = JSON.parse(savedChats);
      const loadedChats = parsed.map((chat: any) => ({
        ...chat,
        timestamp: new Date(chat.timestamp),
        messages: chat.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        })),
      }));
      
      if (loadedChats.length > 0) {
        setChats(loadedChats);
        setCurrentChatId(loadedChats[0].id);
      }
    } else {
      // Pri prvom spustení vytvor nový chat
      const newChat: Chat = {
        id: Date.now().toString(),
        title: 'Nový chat',
        messages: [],
        timestamp: new Date(),
        totalCost: 0,
      };
      setChats([newChat]);
      setCurrentChatId(newChat.id);
    }

    // Načítaj projekty z MongoDB
    fetch('http://localhost:3001/api/projects/radovan')
      .then(res => res.json())
      .then(data => setProjects(data))
      .catch(err => console.error('❌ Chyba pri načítaní projektov:', err));
  }, []);

  useEffect(() => {
    if (chats.length > 0) {
      localStorage.setItem('radovan-chats', JSON.stringify(chats));
    }
  }, [chats]);

  // Vypočítaj celkové štatistiky
  const totalStats = useMemo(() => {
    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    let totalCost = 0;

    chats.forEach((chat) => {
      chat.messages.forEach((msg) => {
        if (msg.tokenCost) {
          if (msg.role === 'user') {
            totalInputTokens += msg.tokenCost.input || 0;
          } else {
            totalInputTokens += msg.tokenCost.input || 0;
            totalOutputTokens += msg.tokenCost.output || 0;
          }
        }
      });
      totalCost += chat.totalCost || 0;
    });

    return {
      tokens: { input: totalInputTokens, output: totalOutputTokens },
      cost: totalCost,
    };
  }, [chats]);

  const handleNewChat = () => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: 'Nový chat',
      messages: [],
      timestamp: new Date(),
      totalCost: 0,
    };
    setChats((prev) => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
  };

  const handleSelectChat = (chatId: string) => {
    setCurrentChatId(chatId);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleCreateProject = async (name: string) => {
    const projectId = Date.now().toString();
    
    try {
      const response = await fetch('http://localhost:3001/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'radovan',
          projectId,
          name,
        }),
      });
      
      if (response.ok) {
        const newProject = await response.json();
        setProjects((prev) => [...prev, newProject]);
      }
    } catch (error) {
      console.error('❌ Chyba pri vytváraní projektu:', error);
    }
  };

  const handleAddChatToProject = async (chatId: string, projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project || project.chatIds.includes(chatId)) return;
    
    const updatedChatIds = [...project.chatIds, chatId];
    
    try {
      const response = await fetch(`http://localhost:3001/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatIds: updatedChatIds }),
      });
      
      if (response.ok) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === projectId ? { ...p, chatIds: updatedChatIds } : p
          )
        );
      }
    } catch (error) {
      console.error('❌ Chyba pri pridávaní chatu do projektu:', error);
    }
  };

  const handleRemoveChatFromProject = async (chatId: string, projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    
    const updatedChatIds = project.chatIds.filter(id => id !== chatId);
    
    try {
      const response = await fetch(`http://localhost:3001/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatIds: updatedChatIds }),
      });
      
      if (response.ok) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === projectId ? { ...p, chatIds: updatedChatIds } : p
          )
        );
      }
    } catch (error) {
      console.error('❌ Chyba pri odstraňovaní chatu z projektu:', error);
    }
  };

  const handleDeleteChat = (chatId: string) => {
    if (confirm('Naozaj chceš zmazať tento chat?')) {
      const remainingChats = chats.filter((chat) => chat.id !== chatId);
      
      if (remainingChats.length === 0) {
        localStorage.removeItem('radovan-chats');
      }
      
      setChats(remainingChats);
      setProjects((prev) =>
        prev.map((project) => ({
          ...project,
          chatIds: project.chatIds.filter((id) => id !== chatId),
        }))
      );
      if (currentChatId === chatId) {
        setCurrentChatId(chats[0]?.id || null);
      }
    }
  };

  const handleRenameChat = (chatId: string, newTitle: string) => {
    setChats((prev) =>
      prev.map((chat) => (chat.id === chatId ? { ...chat, title: newTitle } : chat))
    );
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Naozaj chceš zmazať tento projekt?')) return;
    
    try {
      const response = await fetch(`http://localhost:3001/api/projects/${projectId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== projectId));
      }
    } catch (error) {
      console.error('❌ Chyba pri mazaní projektu:', error);
    }
  };

  const handleRenameProject = async (projectId: string, newName: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName }),
      });
      
      if (response.ok) {
        setProjects((prev) =>
          prev.map((p) => (p.id === projectId ? { ...p, name: newName } : p))
        );
      }
    } catch (error) {
      console.error('❌ Chyba pri premenúvaní projektu:', error);
    }
  };

  const currentChat = chats.find((chat) => chat.id === currentChatId);

  const handleSendMessage = async (userMessage: string) => {
    if (!currentChatId) {
      const newChat: Chat = {
        id: Date.now().toString(),
        title: userMessage.slice(0, 30) + (userMessage.length > 30 ? '...' : ''),
        messages: [],
        timestamp: new Date(),
        totalCost: 0,
      };
      setChats([newChat]);
      setCurrentChatId(newChat.id);
      setTimeout(() => handleSendMessage(userMessage), 100);
      return;
    }

    const userMsg: Message = {
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
      tokenCost: {
        input: 0,
        output: 0,
      },
    };

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === currentChatId
          ? {
              ...chat,
              messages: [...chat.messages, userMsg],
              title:
                chat.messages.length === 0
                  ? userMessage.slice(0, 30) + (userMessage.length > 30 ? '...' : '')
                  : chat.title,
            }
          : chat
      )
    );

    setIsLoading(true);

    try {
      const conversationHistory =
        currentChat?.messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })) || [];

      const response = await fetch(
        import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001/api/chat',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...conversationHistory, { role: 'user', content: userMessage }],
            chatId: currentChatId,
            userId: 'radovan',
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'API Error');
      }

      const data = await response.json();

      const realInputTokens = data.usage.input_tokens || 0;
      const realOutputTokens = data.usage.output_tokens || 0;
      const realCost = data.cost || 0;

      console.log('💰 Real tokens from backend:', {
        input: realInputTokens,
        output: realOutputTokens,
        cost: realCost,
      });

      const assistantMsg: Message = {
        role: 'assistant',
        content: data.content,
        timestamp: new Date(),
        tokenCost: {
          input: 0,
          output: realOutputTokens,
        },
      };

      setChats((prev) =>
        prev.map((chat) => {
          if (chat.id === currentChatId) {
            const updatedMessages = chat.messages.map((msg) =>
              msg === userMsg
                ? {
                    ...msg,
                    tokenCost: {
                      input: realInputTokens,
                      output: 0,
                    },
                  }
                : msg
            );

            return {
              ...chat,
              messages: [...updatedMessages, assistantMsg],
              totalCost: (chat.totalCost || 0) + realCost,
            };
          }
          return chat;
        })
      );
    } catch (error) {
      const errorMsg: Message = {
        role: 'assistant',
        content: `Chyba: ${error instanceof Error ? error.message : 'Neznáma chyba'}`,
        timestamp: new Date(),
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === currentChatId ? { ...chat, messages: [...chat.messages, errorMsg] } : chat
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const currentChatStats = useMemo(() => {
    if (!currentChat) return { tokens: { input: 0, output: 0 }, cost: 0 };
    
    let chatInputTokens = 0;
    let chatOutputTokens = 0;
    
    currentChat.messages.forEach((msg) => {
      if (msg.tokenCost) {
        chatInputTokens += msg.tokenCost.input || 0;
        chatOutputTokens += msg.tokenCost.output || 0;
      }
    });
    
    return {
      tokens: { input: chatInputTokens, output: chatOutputTokens },
      cost: currentChat.totalCost || 0,
    };
  }, [currentChat]);

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        backgroundColor: '#0a0a0a',
        overflow: 'hidden',
      }}
    >
      <Sidebar
        chats={chats}
        projects={projects}
        currentChatId={currentChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onCreateProject={handleCreateProject}
        onAddChatToProject={handleAddChatToProject}
        onRemoveChatFromProject={handleRemoveChatFromProject}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
        onDeleteProject={handleDeleteProject}
        onRenameProject={handleRenameProject}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <ChatStatistics 
        chatTokens={currentChatStats.tokens} 
        chatCost={currentChatStats.cost}
        isVisible={isSidebarOpen}
      />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          marginLeft: isSidebarOpen ? '280px' : '0',
          transition: 'margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div
          style={{
            padding: '20px 32px',
            backgroundColor: '#0a0a0a',
            borderBottom: '1px solid #1a1a1a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backdropFilter: 'blur(10px)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="ripple"
              style={{
                padding: '10px',
                backgroundColor: '#1a1a1a',
                border: '1px solid #333',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '18px',
                color: 'white',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#2a2a2a';
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#1a1a1a';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              ☰
            </button>
            <h1
              style={{
                margin: 0,
                fontSize: '20px',
                fontWeight: '600',
                color: 'white',
                maxWidth: '500px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {currentChat?.title || 'RAVAN'}
            </h1>
          </div>

          <Button onClick={handleNewChat} size="md">
            <span style={{ fontSize: '18px' }}>+</span>
            Nový chat
          </Button>
        </div>

        <ChatWindow messages={currentChat?.messages || []} isLoading={isLoading} />

        <div
          style={{
            padding: '28px 32px',
            backgroundColor: '#0a0a0a',
            borderTop: '1px solid #1a1a1a',
          }}
        >
          <ChatInput onSend={handleSendMessage} disabled={isLoading} />
        </div>
      </div>

      <Settings 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        totalTokens={totalStats.tokens}
        totalCost={totalStats.cost}
      />
    </div>
  );
}

export default App;