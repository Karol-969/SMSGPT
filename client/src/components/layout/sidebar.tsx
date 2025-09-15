import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { MessageSquare, BarChart3, MessageCircle, Settings, ShieldCheck, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Messages", href: "/messages", icon: MessageCircle },
  { name: "Configuration", href: "/configuration", icon: Settings },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col" data-testid="sidebar">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <MessageSquare className="text-primary-foreground text-sm" />
          </div>
          <div>
            <h1 className="font-semibold text-lg" data-testid="app-title">SMS Bridge</h1>
            <p className="text-xs text-muted-foreground" data-testid="app-subtitle">ChatGPT Integration</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <a
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-md transition-colors",
                    isActive
                      ? "bg-secondary text-secondary-foreground font-medium"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                  data-testid={`nav-${item.name.toLowerCase()}`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </a>
              </Link>
            );
          })}
        </div>
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3 p-2 rounded-md bg-muted">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-primary text-primary-foreground">
              <User className="text-xs" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate" data-testid="user-name">Admin User</p>
            <p className="text-xs text-muted-foreground truncate" data-testid="user-email">admin@example.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
