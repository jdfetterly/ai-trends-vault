---
database-plugin: basic
---

```yaml:dbfolder
name: AI News (30d)
description: Curated AI news coverage
columns:
  __file__:
    key: __file__
    id: __file__
    input: markdown
    label: File
    accessorKey: __file__
    isMetadata: true
    skipPersist: false
    isDragDisabled: false
    csvCandidate: true
    position: 0
    isHidden: false
    sortIndex: -1
    config:
      enable_media_view: true
      link_alias_enabled: true
      media_width: 100
      media_height: 100
      isInline: true
      task_hide_completed: true
      footer_type: none
      persist_changes: false
  date:
    input: calendar
    accessorKey: date
    key: date
    id: date
    label: date
    position: 100
    skipPersist: false
    isHidden: false
    sortIndex: -1
    config:
      enable_media_view: true
      link_alias_enabled: true
      media_width: 100
      media_height: 100
      isInline: false
      task_hide_completed: true
      footer_type: none
      persist_changes: false
  title:
    input: text
    accessorKey: title
    key: title
    id: title
    label: title
    position: 100
    skipPersist: false
    isHidden: false
    sortIndex: -1
    config:
      enable_media_view: true
      link_alias_enabled: true
      media_width: 100
      media_height: 100
      isInline: false
      task_hide_completed: true
      footer_type: none
      persist_changes: false
  topics:
    input: tags
    accessorKey: topics
    key: topics
    id: topics
    label: topics
    position: 100
    skipPersist: false
    isHidden: false
    sortIndex: -1
    options:
      - { label: "AI", value: "AI", color: "hsl(188, 95%, 90%)"}
      - { label: "artificial intelligence", value: "artificial intelligence", color: "hsl(4, 95%, 90%)"}
      - { label: "LLM", value: "LLM", color: "hsl(291, 95%, 90%)"}
      - { label: "generative AI", value: "generative AI", color: "hsl(282, 95%, 90%)"}
      - { label: "agents", value: "agents", color: "hsl(265, 95%, 90%)"}
      - { label: "RAG", value: "RAG", color: "hsl(74, 95%, 90%)"}
      - { label: "multimodal", value: "multimodal", color: "hsl(24, 95%, 90%)"}
      - { label: "AI safety", value: "AI safety", color: "hsl(151, 95%, 90%)"}
      - { label: "compute", value: "compute", color: "hsl(95, 95%, 90%)"}
      - { label: "knowledge graph", value: "knowledge graph", color: "hsl(225, 95%, 90%)"}
      - { label: "AI Governance", value: "AI Governance", color: "hsl(17, 95%, 90%)"}
      - { label: "Vibe Coding", value: "Vibe Coding", color: "hsl(208, 95%, 90%)"}
    config:
      enable_media_view: true
      link_alias_enabled: true
      media_width: 100
      media_height: 100
      isInline: false
      task_hide_completed: true
      footer_type: none
      persist_changes: false
  entities:
    input: tags
    accessorKey: entities
    key: entities
    id: entities
    label: entities
    position: 100
    skipPersist: false
    isHidden: false
    sortIndex: -1
    options:
    config:
      enable_media_view: true
      link_alias_enabled: true
      media_width: 100
      media_height: 100
      isInline: false
      task_hide_completed: true
      footer_type: none
      persist_changes: false
  signal_score:
    input: number
    accessorKey: signal_score
    key: signal_score
    id: signal_score
    label: signal_score
    position: 100
    skipPersist: false
    isHidden: false
    sortIndex: -1
    config:
      enable_media_view: true
      link_alias_enabled: true
      media_width: 100
      media_height: 100
      isInline: false
      task_hide_completed: true
      footer_type: none
      persist_changes: false
config:
  remove_field_when_delete_column: false
  cell_size: normal
  sticky_first_column: false
  group_folder_column: 
  remove_empty_folders: false
  automatically_group_files: false
  hoist_files_with_empty_attributes: true
  show_metadata_created: false
  show_metadata_modified: false
  show_metadata_tasks: false
  show_metadata_inlinks: false
  show_metadata_outlinks: false
  show_metadata_tags: false
  source_data: query
  source_form_result: "FROM \"AI/news\"nWHERE date >= date(today) - dur(30 days)n"
  source_destination_path: /
  row_templates_folder: /
  current_row_template: 
  pagination_size: 10
  font_size: 16
  enable_js_formulas: false
  formula_folder_path: /
  inline_default: false
  inline_new_position: last_field
  date_format: yyyy-MM-dd
  datetime_format: "yyyy-MM-dd HH:mm:ss"
  metadata_date_format: "yyyy-MM-dd HH:mm:ss"
  enable_footer: false
  implementation: default
filters:
  enabled: false
  conditions:
```
