import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useListContacts, useCreateContact, getListContactsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Send, Mail, Phone } from "lucide-react";
import { Link } from "wouter";

const COLORS = ["#4285F4", "#34A853", "#EA4335", "#FBBC05", "#9C27B0", "#FF5722", "#00BCD4", "#607D8B"];

export default function Contacts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: contacts, isLoading } = useListContacts();
  const createContact = useCreateContact();
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const initials = name.trim().split(" ").filter(Boolean).map((w) => w[0].toUpperCase()).slice(0, 2).join("");
  const color = COLORS[name.length % COLORS.length];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !initials) return;

    createContact.mutate(
      {
        data: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          initials,
          color,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
          toast({ title: "Contact added" });
          setOpen(false);
          setName(""); setEmail(""); setPhone("");
        },
        onError: () => {
          toast({ title: "Failed to add contact", variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
          <p className="text-muted-foreground text-sm mt-0.5">People you send money to</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-tool="contacts-add-btn" className="rounded-xl flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Contact
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Contact</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              {initials && (
                <div className="flex justify-center">
                  <div
                    className="h-16 w-16 rounded-full flex items-center justify-center text-white text-xl font-bold"
                    style={{ backgroundColor: color }}
                  >
                    {initials}
                  </div>
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="c-name">Full Name</Label>
                <Input id="c-name" placeholder="Jane Smith" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-email">Email</Label>
                <Input id="c-email" type="email" placeholder="jane@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-phone">Phone (optional)</Label>
                <Input id="c-phone" type="tel" placeholder="+1 555-0100" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <Button type="submit" className="w-full rounded-xl" disabled={!name || !email || createContact.isPending}>
                {createContact.isPending ? "Adding..." : "Add Contact"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div data-tool="contacts-list" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}><CardContent className="pt-5 pb-5"><Skeleton className="h-14 w-full" /></CardContent></Card>
            ))
          : contacts?.length
          ? contacts.map((contact) => (
              <Card key={contact.id} className="hover:shadow-md transition-all">
                <CardContent className="pt-5 pb-5 flex items-center gap-4">
                  <div
                    className="h-12 w-12 rounded-full flex items-center justify-center text-white font-bold text-base shrink-0"
                    style={{ backgroundColor: contact.color ?? "#4285F4" }}
                  >
                    {contact.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{contact.name}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <Mail className="h-3 w-3" />
                      <span className="truncate">{contact.email}</span>
                    </div>
                    {contact.phone && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                        <Phone className="h-3 w-3" />
                        <span>{contact.phone}</span>
                      </div>
                    )}
                  </div>
                  <Link href="/transfer">
                    <Button size="sm" variant="outline" className="rounded-xl shrink-0">
                      <Send className="h-3.5 w-3.5 mr-1.5" />
                      Send
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))
          : (
            <div className="col-span-2 text-center py-16">
              <p className="text-muted-foreground">No contacts yet</p>
              <Button variant="link" onClick={() => setOpen(true)}>Add your first contact</Button>
            </div>
          )}
      </div>
    </div>
  );
}
