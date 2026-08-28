import { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Bot, User as UserIcon, Send, Mic, Paperclip, Copy, 
  Trash2, PlusCircle, Activity, Calendar, Users, FileText, HeartPulse, 
  Pill, Zap, CheckCircle
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

// Types
interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const suggestions = [
    { title: 'Patient Insights', prompt: "Show me today's patient statistics", icon: Users, color: 'text-blue-500' },
    { title: 'Appointments', prompt: "What are today's busiest appointment hours?", icon: Calendar, color: 'text-indigo-500' },
    { title: 'Doctors', prompt: "Which doctors are currently available?", icon: HeartPulse, color: 'text-emerald-500' },
    { title: 'Reports', prompt: "Summarize this month's healthcare performance", icon: FileText, color: 'text-amber-500' },
    { title: 'Departments', prompt: "Which department has the highest completion rate?", icon: Activity, color: 'text-purple-500' },
    { title: 'Prescriptions', prompt: "Show the most prescribed medicines", icon: Pill, color: 'text-teal-500' },
  ];

  const tools = [
    'Analyze Patients',
    'Analyze Appointments',
    'Analyze Revenue',
    'Analyze Departments',
    'Summarize Records',
    'Review Prescriptions'
  ];

  const generateAIResponse = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('appointment')) {
      return "Today there are 42 scheduled appointments. 34 are confirmed, 5 are pending, and 3 have been cancelled. The busiest period is between 10:00 AM and 12:00 PM.";
    }
    if (lower.includes('patient')) {
      return "CareFlow currently manages 2,847 patients. Patient registrations have increased by 12.5% this month, with 486 new patients registered.";
    }
    if (lower.includes('doctor') || lower.includes('available')) {
      return "There are 128 registered doctors. Currently, 86 are available, 12 are on leave, and 94 are active specialists. Dr. Emily Carter and Dr. Michael Smith are currently available for consultation.";
    }
    if (lower.includes('department') || lower.includes('completion')) {
      return "Pediatrics currently has the highest appointment completion rate at 95%, followed by Cardiology at 94%. We have 16 active departments.";
    }
    if (lower.includes('report') || lower.includes('performance') || lower.includes('revenue')) {
      return "Total revenue this month is $48,290, which is an increase of 14.3%. The average revenue per appointment is $125.40.";
    }
    if (lower.includes('prescription') || lower.includes('medicine')) {
      return "There are 1,284 active prescriptions. The most prescribed medications this week are Paracetamol (842) and Amoxicillin (426).";
    }
    
    return "I'm currently operating in demo mode. Connect an AI provider later to enable full conversational intelligence.";
  };

  const handleSend = (text: string = inputText) => {
    if (!text.trim()) return;
    
    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI delay
    setTimeout(() => {
      const responseText = generateAIResponse(text);
      const newAIMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, newAIMsg]);
      setIsTyping(false);
    }, 1000);
  };

  const clearChat = () => {
    setMessages([]);
  };

  const copyResponse = (text: string) => {
    try {
      navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-6 h-[calc(100vh-theme(spacing.16))] sm:h-auto flex flex-col sm:block">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            CareFlow AI Assistant <Sparkles className="w-5 h-5 ml-2 text-indigo-500" />
          </h1>
          <p className="text-sm text-gray-500 mt-1">Your intelligent healthcare management assistant.</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-semibold border border-emerald-100">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          AI Online
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0 overflow-hidden sm:overflow-visible">
        
        {/* Main Chat Interface (Left Column) */}
        <div className="lg:col-span-2 flex flex-col h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          
          {/* Chat Controls Header */}
          <div className="flex justify-between items-center p-3 sm:p-4 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md">
              <Bot className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
              Demo AI
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={clearChat} className="text-gray-500 text-xs px-2 h-8">
                <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Clear Chat
              </Button>
              <Button variant="outline" size="sm" onClick={clearChat} className="text-xs px-2 h-8 border-gray-200">
                <PlusCircle className="w-3.5 h-3.5 mr-1.5" /> New Conversation
              </Button>
            </div>
          </div>

          {/* Chat Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center animate-in fade-in duration-500">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                  <Sparkles className="w-8 h-8 text-indigo-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Hello! I'm CareFlow AI 👋</h2>
                <p className="text-gray-500 text-center max-w-md mb-8 text-sm">
                  I can help you analyze patient information, appointments, medical records, prescriptions, and healthcare operations.
                </p>
                
                <div className="w-full max-w-2xl">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 ml-1">Suggested Questions</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {suggestions.map((sug, i) => (
                      <button 
                        key={i} 
                        onClick={() => handleSend(sug.prompt)}
                        className="text-left p-3 sm:p-4 rounded-xl border border-gray-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all group flex flex-col gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <sug.icon className={`w-4 h-4 ${sug.color}`} />
                          <span className="text-xs font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{sug.title}</span>
                        </div>
                        <span className="text-sm text-gray-600">{sug.prompt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6 pb-2">
                {/* Initial welcome in active chat */}
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="flex-1 max-w-[85%]">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="font-semibold text-gray-900 text-sm">CareFlow AI</span>
                      <span className="text-xs text-gray-400">System</span>
                    </div>
                    <div className="bg-gray-50 p-3.5 rounded-2xl rounded-tl-sm text-sm text-gray-700 border border-gray-100">
                      How can I help you with your healthcare operations today?
                    </div>
                  </div>
                </div>

                {/* Chat History */}
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      msg.sender === 'user' ? 'bg-blue-600' : 'bg-indigo-100'
                    }`}>
                      {msg.sender === 'user' ? (
                        <UserIcon className="w-4 h-4 text-white" />
                      ) : (
                        <Bot className="w-4 h-4 text-indigo-600" />
                      )}
                    </div>
                    
                    <div className={`flex-1 flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="font-semibold text-gray-900 text-sm">
                          {msg.sender === 'user' ? 'You' : 'CareFlow AI'}
                        </span>
                        <span className="text-xs text-gray-400">{msg.timestamp}</span>
                      </div>
                      
                      <div className="group relative max-w-[85%]">
                        <div className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                          msg.sender === 'user' 
                            ? 'bg-blue-600 text-white rounded-tr-sm shadow-sm' 
                            : 'bg-white text-gray-800 rounded-tl-sm border border-gray-200 shadow-sm'
                        }`}>
                          {msg.text}
                        </div>
                        
                        {msg.sender === 'ai' && (
                          <button 
                            onClick={() => copyResponse(msg.text)}
                            className="absolute -right-8 top-2 p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                            title="Copy response"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div className="flex-1 max-w-[85%]">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="font-semibold text-gray-900 text-sm">CareFlow AI</span>
                      </div>
                      <div className="bg-white p-4 rounded-2xl rounded-tl-sm border border-gray-200 shadow-sm inline-flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Chat Input Area */}
          <div className="p-3 sm:p-4 bg-white border-t border-gray-100">
            <div className="relative flex items-center bg-gray-50 border border-gray-200 rounded-xl p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-300 transition-all">
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg">
                <Paperclip className="w-5 h-5" />
              </button>
              
              <input 
                type="text"
                placeholder="Ask CareFlow AI anything about your healthcare operations..."
                className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-2 text-gray-900 outline-none"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
              
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg mr-1">
                <Mic className="w-5 h-5" />
              </button>
              
              <Button 
                variant="primary" 
                className="h-10 w-10 sm:w-auto px-0 sm:px-4 shrink-0 rounded-lg bg-indigo-600 hover:bg-indigo-700 shadow-sm"
                onClick={() => handleSend()}
                disabled={!inputText.trim() || isTyping}
              >
                <Send className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </div>
            <div className="text-center mt-2">
              <span className="text-[10px] text-gray-400">CareFlow AI can make mistakes. Consider verifying important healthcare data.</span>
            </div>
          </div>
        </div>

        {/* Right Panel (Insights, Tools, Status) */}
        <div className="space-y-6 hidden sm:block overflow-y-auto sm:overflow-visible">
          
          {/* 10. AI Status */}
          <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-100/50">
            <CardContent className="p-4">
               <div className="flex items-center gap-3 mb-4 border-b border-indigo-100/50 pb-3">
                 <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                   <Zap className="w-5 h-5" />
                 </div>
                 <div>
                   <h3 className="font-bold text-indigo-900 text-sm">AI Status</h3>
                   <p className="text-xs text-indigo-600/80">System Connectivity</p>
                 </div>
               </div>
               <div className="space-y-2 text-sm">
                 <div className="flex justify-between items-center">
                   <span className="text-indigo-800/70 font-medium">Status</span>
                   <span className="flex items-center text-emerald-600 font-semibold text-xs"><span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span> Online</span>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-indigo-800/70 font-medium">Mode</span>
                   <span className="text-indigo-900 font-semibold text-xs bg-indigo-100 px-2 py-0.5 rounded">Demo Mode</span>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-indigo-800/70 font-medium">Provider</span>
                   <span className="text-indigo-900 font-semibold text-xs">Local Assistant</span>
                 </div>
               </div>
            </CardContent>
          </Card>

          {/* 7. AI Insight Cards */}
          <Card>
            <div className="p-4 border-b border-gray-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h2 className="font-semibold text-gray-900 text-sm">AI Insights</h2>
            </div>
            <CardContent className="p-4 space-y-4">
               
               <div className="flex items-start gap-3">
                 <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md shrink-0"><Calendar className="w-4 h-4" /></div>
                 <div>
                   <p className="text-sm font-semibold text-gray-900">Appointment Demand</p>
                   <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">Morning appointments are currently the busiest.</p>
                 </div>
               </div>
               
               <div className="flex items-start gap-3">
                 <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-md shrink-0"><Users className="w-4 h-4" /></div>
                 <div>
                   <p className="text-sm font-semibold text-gray-900">Patient Growth</p>
                   <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">Patient registrations increased 12.5%.</p>
                 </div>
               </div>
               
               <div className="flex items-start gap-3">
                 <div className="p-1.5 bg-purple-50 text-purple-600 rounded-md shrink-0"><CheckCircle className="w-4 h-4" /></div>
                 <div>
                   <p className="text-sm font-semibold text-gray-900">Department Performance</p>
                   <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">Pediatrics currently has the highest completion rate.</p>
                 </div>
               </div>
               
               <div className="flex items-start gap-3">
                 <div className="p-1.5 bg-amber-50 text-amber-600 rounded-md shrink-0"><Activity className="w-4 h-4" /></div>
                 <div>
                   <p className="text-sm font-semibold text-gray-900">Revenue Trend</p>
                   <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">Healthcare revenue is trending upward.</p>
                 </div>
               </div>

            </CardContent>
          </Card>

          {/* 8. Quick Tools */}
          <Card>
            <div className="p-4 border-b border-gray-100 flex items-center gap-2">
              <Bot className="w-4 h-4 text-indigo-500" />
              <h2 className="font-semibold text-gray-900 text-sm">AI Tools</h2>
            </div>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-2">
                 {tools.map(tool => (
                   <button
                     key={tool}
                     onClick={() => handleSend(tool)}
                     className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-300 transition-colors text-left"
                   >
                     {tool}
                   </button>
                 ))}
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

    </div>
  );
}
