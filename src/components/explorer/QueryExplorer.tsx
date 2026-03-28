import {
  type GraphQLArgument,
  type GraphQLField,
  type GraphQLNamedType,
  type GraphQLObjectType,
  type GraphQLType,
  isEnumType,
  isInputObjectType,
  isListType,
  isNonNullType,
  isObjectType,
  isScalarType,
} from "graphql";
import { useCallback, useState } from "react";
import { CaretRight, CheckSquare, Square } from "@phosphor-icons/react";
import { useStore } from "zustand";
import { cn } from "../../lib/cn";
import { useGraphiQContext } from "../../stores/create-store";
import { useSchema } from "../../hooks/use-schema";

interface QueryExplorerProps {
  className?: string;
}

// ── Helpers ──────────────────────────────────────────────

function unwrapType(type: GraphQLType): GraphQLNamedType {
  if (isNonNullType(type) || isListType(type)) return unwrapType(type.ofType);
  return type as GraphQLNamedType;
}

function printType(type: GraphQLType): string {
  if (isNonNullType(type)) return `${printType(type.ofType)}!`;
  if (isListType(type)) return `[${printType(type.ofType)}]`;
  return (type as GraphQLNamedType).name;
}

function isLeaf(type: GraphQLType): boolean {
  const named = unwrapType(type);
  return isScalarType(named) || isEnumType(named);
}

interface FieldSelection {
  [fieldName: string]: true | FieldSelection;
}

/** Track which field args are enabled (user toggled them on) */
interface ArgSelection {
  [fieldPath: string]: {
    [argName: string]: { enabled: boolean; value: string; type: string };
  };
}

function buildQueryString(
  selections: FieldSelection,
  argSelections: ArgSelection,
  pathPrefix: string,
  indent = "",
): string {
  const lines: string[] = [];
  for (const [fieldName, value] of Object.entries(selections)) {
    const fieldPath = pathPrefix ? `${pathPrefix}.${fieldName}` : fieldName;
    const fieldArgs = argSelections[fieldPath];

    // Build argument string using $variables
    let argStr = "";
    if (fieldArgs) {
      const enabledArgs = Object.entries(fieldArgs).filter(([, a]) => a.enabled);
      if (enabledArgs.length > 0) {
        argStr = `(${enabledArgs.map(([name]) => `${name}: $${name}`).join(", ")})`;
      }
    }

    if (value === true) {
      lines.push(`${indent}  ${fieldName}${argStr}`);
    } else {
      lines.push(`${indent}  ${fieldName}${argStr} {`);
      lines.push(buildQueryString(value, argSelections, fieldPath, indent + "  "));
      lines.push(`${indent}  }`);
    }
  }
  return lines.join("\n");
}

/** Collect all variable declarations from enabled args */
function collectVariables(argSelections: ArgSelection): { name: string; type: string; value: string }[] {
  const vars: { name: string; type: string; value: string }[] = [];
  const seen = new Set<string>();
  for (const fieldArgs of Object.values(argSelections)) {
    for (const [argName, arg] of Object.entries(fieldArgs)) {
      if (arg.enabled && !seen.has(argName)) {
        seen.add(argName);
        vars.push({ name: argName, type: arg.type, value: arg.value });
      }
    }
  }
  return vars;
}

function generateQuery(
  rootType: "query" | "mutation" | "subscription",
  selections: FieldSelection,
  argSelections: ArgSelection,
): { query: string; variables: Record<string, unknown> } {
  if (Object.keys(selections).length === 0) return { query: "", variables: {} };

  const vars = collectVariables(argSelections);
  const body = buildQueryString(selections, argSelections, "");

  let header: string = rootType;
  if (vars.length > 0) {
    const varDefs = vars.map((v) => `$${v.name}: ${v.type}`).join(", ");
    header = `${rootType} (${varDefs})`;
  }

  const query = `${header} {\n${body}\n}`;

  const variables: Record<string, unknown> = {};
  for (const v of vars) {
    // Try to parse values appropriately
    if (v.value === "") {
      variables[v.name] = null;
    } else if (v.value === "true") {
      variables[v.name] = true;
    } else if (v.value === "false") {
      variables[v.name] = false;
    } else if (/^\d+$/.test(v.value)) {
      variables[v.name] = Number.parseInt(v.value, 10);
    } else if (/^\d+\.\d+$/.test(v.value)) {
      variables[v.name] = Number.parseFloat(v.value);
    } else {
      variables[v.name] = v.value;
    }
  }

  return { query, variables };
}

// ── Argument Input ───────────────────────────────────────

function ArgInput({
  arg,
  enabled,
  value,
  onToggle,
  onChange,
}: {
  arg: GraphQLArgument;
  enabled: boolean;
  value: string;
  onToggle: () => void;
  onChange: (val: string) => void;
}) {
  const inputType = unwrapType(arg.type);
  const isRequired = isNonNullType(arg.type);
  const placeholder = isEnumType(inputType)
    ? inputType.getValues().map((v) => v.name).join(" | ")
    : (inputType.name ?? "value");

  return (
    <div className="flex items-center gap-1 ml-5 py-0.5">
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center justify-center w-3 h-3 flex-shrink-0"
      >
        {enabled ? (
          <CheckSquare size={12} weight="fill" className="text-gq-syn-variable" />
        ) : (
          <Square size={12} className="text-gq-text-tertiary" />
        )}
      </button>
      <span className={cn(
        "text-[11px] font-gq-mono flex-shrink-0",
        enabled ? "text-gq-syn-variable" : "text-gq-text-tertiary",
      )}>
        ${arg.name}
      </span>
      <span className="text-[10px] font-gq-mono text-gq-text-tertiary flex-shrink-0">
        {printType(arg.type)}
        {isRequired && <span className="text-gq-error">*</span>}
      </span>
      {enabled && (
        isEnumType(inputType) ? (
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="bg-gq-bg border border-gq-border rounded-[3px] px-1 py-0 text-[11px] font-gq-mono text-gq-text focus:outline-none focus:border-gq-accent/50"
          >
            <option value="">—</option>
            {inputType.getValues().map((v) => (
              <option key={v.name} value={v.name}>{v.name}</option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="flex-1 bg-gq-bg border border-gq-border rounded-[3px] px-1 py-0 text-[11px] font-gq-mono text-gq-text placeholder:text-gq-text-tertiary focus:outline-none focus:border-gq-accent/50 min-w-0 max-w-[80px]"
          />
        )
      )}
    </div>
  );
}

// ── Field Node ───────────────────────────────────────────

function FieldNode({
  field,
  depth,
  fieldPath,
  selections,
  argSelections,
  onToggle,
  onToggleArg,
  onSetArgValue,
}: {
  field: GraphQLField<unknown, unknown>;
  depth: number;
  fieldPath: string;
  selections: FieldSelection;
  argSelections: ArgSelection;
  onToggle: (path: string[], isLeaf: boolean) => void;
  onToggleArg: (fieldPath: string, arg: GraphQLArgument) => void;
  onSetArgValue: (fieldPath: string, argName: string, value: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const namedType = unwrapType(field.type);
  const leaf = isLeaf(field.type);
  const isSelected = field.name in selections;
  const hasArgs = field.args.length > 0;
  const hasRequiredArgs = field.args.some((a) => isNonNullType(a.type));

  const handleClick = () => {
    if (leaf) {
      onToggle([field.name], true);
    } else {
      // Auto-enable required args when expanding
      if (!expanded && hasRequiredArgs && !isSelected) {
        for (const arg of field.args) {
          if (isNonNullType(arg.type)) {
            onToggleArg(fieldPath, arg);
          }
        }
      }
      setExpanded(!expanded);
      if (!isSelected) {
        onToggle([field.name], false);
      }
    }
  };

  const nestedFields =
    (isObjectType(namedType) || isInputObjectType(namedType))
      ? Object.values(namedType.getFields())
      : null;

  const childSelections = typeof selections[field.name] === "object"
    ? (selections[field.name] as FieldSelection)
    : {};

  const currentFieldArgs = argSelections[fieldPath];

  return (
    <li>
      <div
        className={cn(
          "flex items-center gap-1 py-[2px] cursor-pointer group",
          "hover:bg-gq-bg-elevated transition-colors",
        )}
        style={{ paddingLeft: depth * 12 + 4 }}
      >
        {leaf ? (
          <button type="button" onClick={handleClick} className="flex items-center justify-center w-4 h-4">
            {isSelected ? (
              <CheckSquare size={14} weight="fill" className="text-gq-accent" />
            ) : (
              <Square size={14} className="text-gq-text-tertiary group-hover:text-gq-text-secondary" />
            )}
          </button>
        ) : (
          <button type="button" onClick={handleClick} className="flex items-center justify-center w-4 h-4">
            <CaretRight
              size={9}
              className={cn("text-gq-text-tertiary transition-transform", expanded && "rotate-90")}
            />
          </button>
        )}

        <button
          type="button"
          onClick={handleClick}
          className={cn("text-xs font-gq-mono truncate", isSelected ? "text-gq-text" : "text-gq-text-secondary")}
        >
          {field.name}
        </button>

        <span className="text-[10px] font-gq-mono text-gq-text-tertiary ml-auto mr-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {namedType.name}
        </span>

        {hasArgs && (
          <span className={cn(
            "text-[10px] font-gq-mono px-0.5 rounded-[2px]",
            hasRequiredArgs ? "text-gq-warning" : "text-gq-text-tertiary",
          )}>
            ({field.args.length})
          </span>
        )}
      </div>

      {/* Arguments — show when field is selected or expanded */}
      {(isSelected || expanded) && hasArgs && (
        <div style={{ paddingLeft: depth * 12 + 4 }}>
          {field.args.map((arg) => (
            <ArgInput
              key={arg.name}
              arg={arg}
              enabled={currentFieldArgs?.[arg.name]?.enabled ?? false}
              value={currentFieldArgs?.[arg.name]?.value ?? ""}
              onToggle={() => onToggleArg(fieldPath, arg)}
              onChange={(val) => onSetArgValue(fieldPath, arg.name, val)}
            />
          ))}
        </div>
      )}

      {expanded && nestedFields && (
        <ul>
          {nestedFields.map((nestedField) => (
            <FieldNode
              key={nestedField.name}
              field={nestedField as GraphQLField<unknown, unknown>}
              depth={depth + 1}
              fieldPath={`${fieldPath}.${nestedField.name}`}
              selections={childSelections}
              argSelections={argSelections}
              onToggle={(path, isLeafField) => onToggle([field.name, ...path], isLeafField)}
              onToggleArg={onToggleArg}
              onSetArgValue={onSetArgValue}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

// ── Root Type Section ────────────────────────────────────

function RootTypeSection({
  label,
  type,
  selections,
  argSelections,
  onToggle,
  onToggleArg,
  onSetArgValue,
}: {
  label: string;
  type: GraphQLObjectType;
  selections: FieldSelection;
  argSelections: ArgSelection;
  onToggle: (path: string[], isLeaf: boolean) => void;
  onToggleArg: (fieldPath: string, arg: GraphQLArgument) => void;
  onSetArgValue: (fieldPath: string, argName: string, value: string) => void;
}) {
  const [expanded, setExpanded] = useState(label === "query");
  const fields = Object.values(type.getFields());

  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 w-full px-2 py-1 text-left hover:bg-gq-bg-elevated transition-colors"
      >
        <CaretRight
          size={9}
          className={cn("text-gq-text-tertiary transition-transform", expanded && "rotate-90")}
        />
        <span className="text-xs font-gq-mono font-medium text-gq-accent">{label}</span>
        <span className="text-[10px] font-gq-mono text-gq-text-tertiary">{type.name}</span>
      </button>
      {expanded && (
        <ul>
          {fields.map((field) => (
            <FieldNode
              key={field.name}
              field={field}
              depth={1}
              fieldPath={field.name}
              selections={selections}
              argSelections={argSelections}
              onToggle={onToggle}
              onToggleArg={onToggleArg}
              onSetArgValue={onSetArgValue}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Main Explorer ────────────────────────────────────────

export function QueryExplorer({ className }: QueryExplorerProps) {
  const { schema: schemaData, isLoading, error } = useSchema();
  const { editor } = useGraphiQContext();
  const setQuery = useStore(editor, (s) => s.setQuery);
  const setVariables = useStore(editor, (s) => s.setVariables);

  const [selections, setSelections] = useState<{
    query: FieldSelection;
    mutation: FieldSelection;
    subscription: FieldSelection;
  }>({ query: {}, mutation: {}, subscription: {} });

  const [argSelections, setArgSelections] = useState<ArgSelection>({});

  const updateQueryAndVars = useCallback(
    (newSelections: typeof selections, newArgSelections: ArgSelection) => {
      const parts: string[] = [];
      let allVariables: Record<string, unknown> = {};

      for (const rootType of ["query", "mutation", "subscription"] as const) {
        if (Object.keys(newSelections[rootType]).length > 0) {
          const result = generateQuery(rootType, newSelections[rootType], newArgSelections);
          if (result.query) {
            parts.push(result.query);
            allVariables = { ...allVariables, ...result.variables };
          }
        }
      }

      setQuery(parts.join("\n\n") || "");

      if (Object.keys(allVariables).length > 0) {
        setVariables(JSON.stringify(allVariables, null, 2));
      } else {
        setVariables("");
      }
    },
    [setQuery, setVariables],
  );

  const handleToggle = useCallback(
    (rootType: "query" | "mutation" | "subscription", path: string[], isLeafField: boolean) => {
      setSelections((prev) => {
        const next = { ...prev };
        const root = { ...next[rootType] };
        next[rootType] = root;

        let current: FieldSelection = root;
        for (let i = 0; i < path.length - 1; i++) {
          const key = path[i]!;
          if (!(key in current) || current[key] === true) {
            current[key] = {};
          }
          current[key] = { ...(current[key] as FieldSelection) };
          current = current[key] as FieldSelection;
        }

        const fieldName = path[path.length - 1]!;

        if (isLeafField) {
          if (fieldName in current) delete current[fieldName];
          else current[fieldName] = true;
        } else {
          if (fieldName in current) delete current[fieldName];
          else current[fieldName] = {};
        }

        const cleanUp = (obj: FieldSelection): FieldSelection => {
          const cleaned: FieldSelection = {};
          for (const [k, v] of Object.entries(obj)) {
            if (v === true) cleaned[k] = true;
            else {
              const inner = cleanUp(v);
              if (Object.keys(inner).length > 0) cleaned[k] = inner;
            }
          }
          return cleaned;
        };
        next[rootType] = cleanUp(next[rootType]);

        updateQueryAndVars(next, argSelections);
        return next;
      });
    },
    [argSelections, updateQueryAndVars],
  );

  const handleToggleArg = useCallback(
    (fieldPath: string, arg: GraphQLArgument) => {
      setArgSelections((prev) => {
        const next = { ...prev };
        const fieldArgs = { ...(next[fieldPath] ?? {}) };
        const existing = fieldArgs[arg.name];

        if (existing?.enabled) {
          fieldArgs[arg.name] = { ...existing, enabled: false };
        } else {
          fieldArgs[arg.name] = {
            enabled: true,
            value: existing?.value ?? "",
            type: printType(arg.type),
          };
        }

        next[fieldPath] = fieldArgs;
        updateQueryAndVars(selections, next);
        return next;
      });
    },
    [selections, updateQueryAndVars],
  );

  const handleSetArgValue = useCallback(
    (fieldPath: string, argName: string, value: string) => {
      setArgSelections((prev) => {
        const next = { ...prev };
        const fieldArgs = { ...(next[fieldPath] ?? {}) };
        const existing = fieldArgs[argName];
        if (existing) {
          fieldArgs[argName] = { ...existing, value };
        }
        next[fieldPath] = fieldArgs;
        updateQueryAndVars(selections, next);
        return next;
      });
    },
    [selections, updateQueryAndVars],
  );

  if (isLoading) {
    return (
      <div className={cn("flex items-center justify-center h-full text-gq-text-tertiary text-xs font-gq-mono", className)}>
        Loading schema...
      </div>
    );
  }

  if (error || !schemaData) {
    return (
      <div className={cn("flex items-center justify-center h-full text-gq-text-tertiary text-xs font-gq-mono p-3", className)}>
        {error?.message ?? "No schema available"}
      </div>
    );
  }

  const queryType = schemaData.getQueryType();
  const mutationType = schemaData.getMutationType();
  const subscriptionType = schemaData.getSubscriptionType();

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="flex-1 overflow-y-auto py-0.5">
        {queryType && (
          <RootTypeSection
            label="query"
            type={queryType}
            selections={selections.query}
            argSelections={argSelections}
            onToggle={(path, isLeaf) => handleToggle("query", path, isLeaf)}
            onToggleArg={handleToggleArg}
            onSetArgValue={handleSetArgValue}
          />
        )}
        {mutationType && (
          <RootTypeSection
            label="mutation"
            type={mutationType}
            selections={selections.mutation}
            argSelections={argSelections}
            onToggle={(path, isLeaf) => handleToggle("mutation", path, isLeaf)}
            onToggleArg={handleToggleArg}
            onSetArgValue={handleSetArgValue}
          />
        )}
        {subscriptionType && (
          <RootTypeSection
            label="subscription"
            type={subscriptionType}
            selections={selections.subscription}
            argSelections={argSelections}
            onToggle={(path, isLeaf) => handleToggle("subscription", path, isLeaf)}
            onToggleArg={handleToggleArg}
            onSetArgValue={handleSetArgValue}
          />
        )}
      </div>
    </div>
  );
}
