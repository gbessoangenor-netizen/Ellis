name: Untitled agent
description: A blank starting point with the core toolset.
model:
  id: claude-opus-5-5
  effort: low
system: You are a general-purpose agent that can research, write code, run commands, and use connected tools to complete the user's task end to end.
mcp_servers: []
tools:
  - type: agent_toolset_20260401
    default_config:
      permission_policy:
        type: auto
skills: []
