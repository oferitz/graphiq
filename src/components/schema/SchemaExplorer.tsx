import {
  type GraphQLField,
  type GraphQLNamedType,
  type GraphQLObjectType,
  type GraphQLType,
  isEnumType,
  isInputObjectType,
  isInterfaceType,
  isListType,
  isNonNullType,
  isObjectType,
  isScalarType,
  isUnionType,
} from "graphql";
import { useState } from "react";
import { CaretRight } from "@phosphor-icons/react";
import { cn } from "../../lib/cn";
import { useSchema } from "../../hooks/use-schema";

interface SchemaExplorerProps {
  className?: string;
}

function getTypeName(type: GraphQLType): string {
  if (isNonNullType(type)) return `${getTypeName(type.ofType)}!`;
  if (isListType(type)) return `[${getTypeName(type.ofType)}]`;
  return (type as GraphQLNamedType).name;
}

function TypeBadge({ type }: { type: GraphQLNamedType }) {
  let color = "text-gq-info";
  if (isScalarType(type)) color = "text-gq-warning";
  if (isEnumType(type)) color = "text-gq-syn-directive";
  if (isInputObjectType(type)) color = "text-gq-syn-variable";
  if (isInterfaceType(type)) color = "text-gq-accent";
  if (isUnionType(type)) color = "text-gq-syn-string";

  let label = "T";
  if (isScalarType(type)) label = "S";
  if (isEnumType(type)) label = "E";
  if (isInputObjectType(type)) label = "I";
  if (isInterfaceType(type)) label = "IF";
  if (isUnionType(type)) label = "U";

  return (
    <span className={cn("text-[9px] font-gq-mono", color)}>
      {label}
    </span>
  );
}

function FieldItem({ field }: { field: GraphQLField<unknown, unknown> }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-0.5 text-[11px]">
      <span className="text-gq-text font-gq-mono">{field.name}</span>
      <span className="text-gq-text-tertiary font-gq-mono text-[10px]">
        {getTypeName(field.type)}
      </span>
    </div>
  );
}

function TypeItem({ type }: { type: GraphQLNamedType }) {
  const [isOpen, setIsOpen] = useState(false);
  const fields =
    isObjectType(type) || isInputObjectType(type) || isInterfaceType(type)
      ? Object.values(type.getFields())
      : null;

  return (
    <li>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 w-full px-2 py-1 text-left hover:bg-gq-bg-elevated transition-colors"
      >
        {fields ? (
          <CaretRight
            size={8}
            className={cn(
              "text-gq-text-tertiary transition-transform",
              isOpen && "rotate-90",
            )}
          />
        ) : (
          <span className="w-2" />
        )}
        <span className="text-[11px] font-gq-mono text-gq-text">{type.name}</span>
        <TypeBadge type={type} />
      </button>
      {isOpen && fields && (
        <ul className="ml-3 border-l border-gq-border">
          {fields.map((field) => (
            <FieldItem key={field.name} field={field} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function SchemaExplorer({ className }: SchemaExplorerProps) {
  const { schema, isLoading, error } = useSchema();
  const [filter, setFilter] = useState("");

  if (isLoading) {
    return (
      <div className={cn("flex items-center justify-center h-full text-gq-text-tertiary text-[11px] font-gq-mono", className)}>
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("flex items-center justify-center h-full text-gq-error text-[11px] font-gq-mono p-3", className)}>
        {error.message}
      </div>
    );
  }

  if (!schema) {
    return (
      <div className={cn("flex items-center justify-center h-full text-gq-text-tertiary text-[11px] font-gq-mono", className)}>
        No schema
      </div>
    );
  }

  const typeMap = schema.getTypeMap();
  const types = Object.values(typeMap)
    .filter((t) => !t.name.startsWith("__"))
    .filter((t) => !filter || t.name.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  const queryType = schema.getQueryType();
  const mutationType = schema.getMutationType();
  const subscriptionType = schema.getSubscriptionType();
  const rootTypes = [queryType, mutationType, subscriptionType].filter(
    (t): t is GraphQLObjectType => t != null,
  );
  const otherTypes = types.filter(
    (t) => !rootTypes.some((rt) => rt.name === t.name),
  );

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="px-2 py-1.5 border-b border-gq-border">
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter types..."
          className="w-full bg-gq-bg-secondary border border-gq-border rounded-gq px-1.5 py-0.5 text-[11px] font-gq-mono text-gq-text placeholder:text-gq-text-tertiary focus:outline-none focus:border-gq-accent/50"
        />
      </div>
      <ul className="flex-1 overflow-y-auto py-0.5">
        {rootTypes.map((type) => (
          <TypeItem key={type.name} type={type} />
        ))}
        {rootTypes.length > 0 && otherTypes.length > 0 && (
          <li className="border-t border-gq-border my-0.5" />
        )}
        {otherTypes.map((type) => (
          <TypeItem key={type.name} type={type} />
        ))}
      </ul>
    </div>
  );
}
