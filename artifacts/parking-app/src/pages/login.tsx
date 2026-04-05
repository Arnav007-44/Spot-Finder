import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "../lib/auth";

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    login(email);
    setLocation("/map");
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 min-h-[100dvh] bg-background bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background">
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="h-16 w-16 bg-primary/20 rounded-2xl flex items-center justify-center mb-4 ring-1 ring-primary/50 shadow-[0_0_30px_hsl(var(--primary)/0.3)]">
            <MapPin className="size-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">ParkEase Mumbai</h1>
          <p className="text-muted-foreground mt-2">Your premium parking concierge</p>
        </div>

        <div className="bg-card/50 backdrop-blur-xl border border-border rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          
          <div className="flex p-1 bg-secondary rounded-full mb-6 relative">
            <div 
              className="absolute inset-y-1 w-[calc(50%-4px)] bg-background rounded-full shadow-sm transition-all duration-300 ease-in-out"
              style={{ transform: isRegister ? "translateX(calc(100% + 4px))" : "translateX(0)" }}
            />
            <button 
              type="button"
              className={`flex-1 py-2 text-sm font-medium z-10 transition-colors ${!isRegister ? "text-foreground" : "text-muted-foreground"}`}
              onClick={() => setIsRegister(false)}
            >
              Sign In
            </button>
            <button 
              type="button"
              className={`flex-1 py-2 text-sm font-medium z-10 transition-colors ${isRegister ? "text-foreground" : "text-muted-foreground"}`}
              onClick={() => setIsRegister(true)}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="mumbai@commuter.com" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="bg-background/50 h-12"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="bg-background/50 h-12"
              />
            </div>

            <Button type="submit" className="w-full h-12 text-lg font-medium shadow-[0_0_15px_hsl(var(--primary)/0.25)] hover:shadow-[0_0_25px_hsl(var(--primary)/0.4)] transition-all mt-4">
              {isRegister ? "Create Account" : "Sign In"}
            </Button>
          </form>

        </div>
      </motion.div>
    </div>
  );
}
