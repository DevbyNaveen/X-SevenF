import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Bot, User, ShoppingCart, UtensilsCrossed, LayoutGrid, Clock, BarChart } from 'lucide-react';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  isTyping?: boolean;
};

type QuickAction = {
  id: string;
  label: string;
  icon: React.ReactNode;
  command: string;
};

interface ChatInterfaceProps {
  businessName: string;
}

const TypewriterText: React.FC<{ text: string; onComplete?: () => void }> = ({ text, onComplete }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 30);
      
      return () => clearTimeout(timer);
    } else if (onComplete) {
      onComplete();
    }
  }, [currentIndex, text, onComplete]);

  return <span>{displayedText}</span>;
};

const EnhancedChatInterface: React.FC<ChatInterfaceProps> = ({ businessName }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial greeting message
  useEffect(() => {
    const welcomeMessage: Message = {
      id: 'welcome',
      text: `Hello! I'm your AI assistant for ${businessName}. I can help you with menu optimization, business analytics, customer service guidance, and operational improvements. How can I assist you today?`,
      sender: 'ai',
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
  }, [businessName]);

  const quickActions: QuickAction[] = [
    { 
      id: 'mark_order_ready', 
      label: 'Mark Order Ready', 
      icon: <ShoppingCart className="h-4 w-4" />, 
      command: 'Mark order #123 as ready for pickup' 
    },
    { 
      id: 'update_availability', 
      label: 'Update Availability', 
      icon: <UtensilsCrossed className="h-4 w-4" />, 
      command: 'Update menu item availability' 
    },
    { 
      id: 'assign_table', 
      label: 'Assign Table', 
      icon: <LayoutGrid className="h-4 w-4" />, 
      command: 'Assign table 5 to party of 4' 
    },
    { 
      id: 'kitchen_alert', 
      label: 'Kitchen Alert', 
      icon: <Clock className="h-4 w-4" />, 
      command: 'Send alert to kitchen about rush order' 
    },
    { 
      id: 'generate_report', 
      label: 'Generate Report', 
      icon: <BarChart className="h-4 w-4" />, 
      command: 'Generate today\'s sales report' 
    },
  ];

  const generateAiResponse = (userMessage: string): string => {
    // Check if the message matches a quick action command
    const matchingAction = quickActions.find(action => 
      userMessage.toLowerCase().includes(action.command.toLowerCase().replace(/\d+/g, '#'))
    );
    
    if (matchingAction) {
      switch (matchingAction.id) {
        case 'mark_order_ready':
          return `I've marked order #123 as ready for pickup. The customer has been notified via SMS. Is there anything else you'd like me to help with regarding orders?`;
        case 'update_availability':
          return `I've updated the availability for your menu items. The changes are now reflected in your online ordering system. Would you like me to suggest any items that might need restocking based on today's sales?`;
        case 'assign_table':
          return `I've assigned table 5 to the party of 4. The table status has been updated in the system. Is there anything else related to table management I can help with?`;
        case 'kitchen_alert':
          return `I've sent an alert to the kitchen about the rush order. The kitchen staff has been notified to prioritize this order. Would you like me to monitor the order progress?`;
        case 'generate_report':
          return `I've generated today's sales report. You can view it in the Analytics section of your dashboard. The report shows a 12% increase in sales compared to yesterday. Would you like me to highlight any specific insights from the report?`;
        default:
          break;
      }
    }
    
    // General responses for other queries
    const responses = [
      `I understand you're asking about "${userMessage}". For ${businessName}, I recommend analyzing your customer preferences and optimizing your menu items for better profit margins.`,
      `That's a great question about "${userMessage}". Let me suggest some strategies for ${businessName} to improve efficiency and customer satisfaction.`,
      `Regarding "${userMessage}", I can help you implement data-driven solutions for ${businessName}. Consider tracking key metrics like order frequency and customer feedback.`,
      `For "${userMessage}" at ${businessName}, I'd recommend focusing on operational excellence and customer experience optimization.`
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const sendMessage = (messageText?: string) => {
    const textToSend = messageText || inputValue.trim();
    if (!textToSend || isAiTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: textToSend,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    
    if (!messageText) {
      setInputValue('');
    }
    
    setIsAiTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: generateAiResponse(textToSend),
        sender: 'ai',
        timestamp: new Date(),
        isTyping: true
      };

      setMessages(prev => [...prev, aiMessage]);
    }, 800);
  };

  const handleQuickAction = (action: QuickAction) => {
    sendMessage(action.command);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTypingComplete = (messageId: string) => {
    setMessages(prev => 
      prev.map(msg => 
        msg.id === messageId ? { ...msg, isTyping: false } : msg
      )
    );
    setIsAiTyping(false);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">AI Assistant</h1>
        <p className="text-muted-foreground mb-6">Get intelligent help managing your restaurant business</p>
      </div>

      <Card className="border border-muted/20 bg-muted/5 flex-1 flex flex-col">
        <CardContent className="p-0 h-full flex flex-col">
          {/* Quick Actions */}
          <div className="p-4 border-b border-muted/20 bg-muted/10">
            <h3 className="text-sm font-medium text-foreground mb-2">Quick Actions</h3>
            <div className="flex flex-wrap gap-2">
              {quickActions.map((action) => (
                <Button
                  key={action.id}
                  variant="outline"
                  size="sm"
                  className="text-xs h-8"
                  onClick={() => handleQuickAction(action)}
                  disabled={isAiTyping}
                >
                  {action.icon}
                  <span className="ml-1">{action.label}</span>
                </Button>
              ))}
            </div>
          </div>
          
          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto min-h-[300px] max-h-[400px]">
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] flex gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.sender === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {message.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div className={`p-3 rounded-lg ${
                      message.sender === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {message.isTyping ? (
                        <TypewriterText 
                          text={message.text} 
                          onComplete={() => handleTypingComplete(message.id)}
                        />
                      ) : (
                        message.text
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {isAiTyping && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] flex gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-muted text-muted-foreground">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="p-3 rounded-lg bg-muted text-muted-foreground">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
          
          {/* Input Area */}
          <div className="p-4 border-t border-muted/20">
            <div className="flex gap-2">
              <Textarea
                ref={textareaRef}
                placeholder="Ask me anything about your restaurant business..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                className="border-muted/30 bg-background/50 resize-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                rows={1}
                disabled={isAiTyping}
              />
              <Button 
                className="bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
                onClick={() => sendMessage()}
                disabled={!inputValue.trim() || isAiTyping}
              >
                Send
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedChatInterface;
