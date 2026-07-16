type Props = {
  breadcrumb: string
  title: string
}

function PageHeader({ breadcrumb, title }: Props) {
  return (
    <header className="page-header">
      <p className="page-header__breadcrumb">/ {breadcrumb}</p>
      <h1>{title}</h1>
    </header>
  )
}

export default PageHeader
