# {{ .Title }}

{{ with .Date }}{{ if not .IsZero }}Date: {{ .Format "2006-01-02" }}
{{ end }}{{ end }}Source: {{ .Permalink }}
{{ with .Params.status }}Status: {{ . }}
{{ end }}{{ with .Params.audience }}Written for: {{ . }}
{{ end }}{{ with .Params.tested }}
Tested with:
{{ range . }}- {{ .name }}: {{ .value }}
{{ end }}{{ end }}
{{ .RawContent | replaceRE `(?m)^\{\{< /?shelf >\}\}\n+` "" }}
