import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  MoreHorizontal, 
  Edit, 
  Ban, 
  CheckCircle, 
  Trash2, 
  MessageCircle,
  Phone,
  Instagram,
  MapPin,
  ExternalLink,
  Shield,
  Users,
  User as UserIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getInitials, formatWhatsAppForDisplay, generateWhatsAppUrl } from '@/lib/utils';
import PlanStatusBadge from '@/components/subscription/PlanStatusBadge';
import type { User } from '@/types';

interface UserTableProps {
  users: User[];
  selectedUsers: Set<string>;
  onSelectUser: (userId: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  onToggleBlock: (userId: string, currentBlocked: boolean) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
  loading: boolean;
  currentUserRole: string;
}

export function UserTable({
  users,
  selectedUsers,
  onSelectUser,
  onSelectAll,
  onToggleBlock,
  onDeleteUser,
  loading,
  currentUserRole
}: UserTableProps) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const allSelected = users.length > 0 && users.every(user => selectedUsers.has(user.id));
  const someSelected = selectedUsers.size > 0 && !allSelected;

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Shield className="h-4 w-4 text-red-500" />;
      case 'parceiro':
        return <Users className="h-4 w-4 text-blue-500" />;
      default:
        return <UserIcon className="h-4 w-4 text-green-500" />;
    }
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Administrador';
      case 'parceiro':
        return 'Parceiro';
      default:
        return 'Vendedor';
    }
  };

  const handleToggleBlock = async (userId: string, currentBlocked: boolean) => {
    try {
      setActionLoading(userId);
      await onToggleBlock(userId, currentBlocked);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      setActionLoading(userId);
      await onDeleteUser(userId);
    } finally {
      setActionLoading(null);
    }
  };

  if (users.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Nenhum usuário encontrado</h3>
        <p className="text-muted-foreground">
          Tente ajustar os filtros ou criar um novo usuário
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={allSelected}
                onCheckedChange={onSelectAll}
                aria-label="Selecionar todos"
                className={someSelected ? "data-[state=checked]:bg-primary" : ""}
              />
            </TableHead>
            <TableHead>Usuário</TableHead>
            <TableHead>Função</TableHead>
            <TableHead>WhatsApp</TableHead>
            <TableHead>Status do Plano</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Cadastrado em</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} className="hover:bg-muted/50">
              <TableCell>
                <Checkbox
                  checked={selectedUsers.has(user.id)}
                  onCheckedChange={(checked) => onSelectUser(user.id, checked as boolean)}
                  aria-label={`Selecionar ${user.name}`}
                />
              </TableCell>
              
              {/* User Info */}
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.avatar_url} alt={user.name} />
                    <AvatarFallback className="text-sm">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm truncate">{user.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                    {user.slug && (
                      <div className="text-xs text-primary truncate">
                        /{user.slug}
                      </div>
                    )}
                  </div>
                </div>
              </TableCell>

              {/* Role */}
              <TableCell>
                <div className="flex items-center gap-2">
                  {getRoleIcon(user.role)}
                  <span className="text-sm">{getRoleText(user.role)}</span>
                </div>
              </TableCell>

              {/* WhatsApp */}
              <TableCell>
                {user.whatsapp ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-green-600 hover:text-green-700 hover:bg-green-50"
                          asChild
                        >
                          <a
                            href={generateWhatsAppUrl(user.whatsapp, `Olá ${user.name}, como posso ajudar?`)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MessageCircle className="h-4 w-4 mr-1" />
                            <span className="text-xs font-mono">
                              {formatWhatsAppForDisplay(user.whatsapp)}
                            </span>
                          </a>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Abrir conversa no WhatsApp</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <span className="text-xs text-muted-foreground">Não informado</span>
                )}
              </TableCell>

              {/* Plan Status */}
              <TableCell>
                <PlanStatusBadge status={user.plan_status} />
              </TableCell>

              {/* User Status */}
              <TableCell>
                {user.is_blocked ? (
                  <Badge variant="destructive" className="text-xs">
                    <Ban className="h-3 w-3 mr-1" />
                    Bloqueado
                  </Badge>
                ) : (
                  <Badge variant="default" className="bg-green-500 hover:bg-green-600 text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Ativo
                  </Badge>
                )}
              </TableCell>

              {/* Created Date */}
              <TableCell>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(user.created_at), "dd/MM/yyyy", { locale: ptBR })}
                </span>
              </TableCell>

              {/* Actions */}
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  {/* Quick Block/Unblock */}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`h-8 w-8 p-0 ${
                            user.is_blocked 
                              ? 'text-green-600 hover:text-green-700 hover:bg-green-50' 
                              : 'text-red-600 hover:text-red-700 hover:bg-red-50'
                          }`}
                          onClick={() => handleToggleBlock(user.id, user.is_blocked)}
                          disabled={actionLoading === user.id || loading}
                        >
                          {user.is_blocked ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            <Ban className="h-4 w-4" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{user.is_blocked ? 'Desbloquear usuário' : 'Bloquear usuário'}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  {/* More Actions Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuLabel>Ações</DropdownMenuLabel>
                      
                      <DropdownMenuItem asChild>
                        <Link to={`/admin/users/${user.id}`}>
                          <Edit className="h-4 w-4 mr-2" />
                          Ver Detalhes
                        </Link>
                      </DropdownMenuItem>

                      {user.phone && (
                        <DropdownMenuItem asChild>
                          <a href={`tel:${user.phone}`}>
                            <Phone className="h-4 w-4 mr-2" />
                            Ligar
                          </a>
                        </DropdownMenuItem>
                      )}

                      {user.instagram && (
                        <DropdownMenuItem asChild>
                          <a 
                            href={`https://instagram.com/${user.instagram}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            <Instagram className="h-4 w-4 mr-2" />
                            Instagram
                          </a>
                        </DropdownMenuItem>
                      )}

                      {user.slug && (
                        <DropdownMenuItem asChild>
                          <a 
                            href={`/${user.slug}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Ver Vitrine
                          </a>
                        </DropdownMenuItem>
                      )}

                      {user.location_url && (
                        <DropdownMenuItem asChild>
                          <a 
                            href={user.location_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            <MapPin className="h-4 w-4 mr-2" />
                            Localização
                          </a>
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuSeparator />

                      <DropdownMenuItem
                        onClick={() => handleToggleBlock(user.id, user.is_blocked)}
                        disabled={actionLoading === user.id}
                        className={user.is_blocked ? 'text-green-600' : 'text-red-600'}
                      >
                        {user.is_blocked ? (
                          <>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Desbloquear
                          </>
                        ) : (
                          <>
                            <Ban className="h-4 w-4 mr-2" />
                            Bloquear
                          </>
                        )}
                      </DropdownMenuItem>

                      {/* Only show delete for non-admin users or if current user is admin */}
                      {(user.role !== 'admin' || currentUserRole === 'admin') && (
                        <>
                          <DropdownMenuSeparator />
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Excluir
                              </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja excluir o usuário "{user.name}"? 
                                  Esta ação não pode ser desfeita e todos os dados associados serão removidos.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Excluir Usuário
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}