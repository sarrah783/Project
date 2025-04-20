import { Page, Text, View, Document, StyleSheet, PDFViewer } from '@react-pdf/renderer'
import { Case } from '../../page'
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica'
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    paddingBottom: 10
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10
  },
  subtitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 15
  },
  text: {
    fontSize: 12,
    marginBottom: 5
  },
  section: {
    marginBottom: 15
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5
  },
  halfWidth: {
    width: '48%'
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    fontSize: 10,
    textAlign: 'center',
    borderTopWidth: 1,
    borderTopColor: '#000',
    paddingTop: 10
  }
})

export const ContractDocument = ({ caseDetails }: { caseDetails: Case }) => {
  const currentDate = new Date().toLocaleDateString('fr-FR')
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
     
        <View style={styles.header}>
          <Text style={styles.title}>CONTRAT D'ENGAGEMENT JURIDIQUE</Text>
          <Text style={styles.text}>N° de dossier: {caseDetails.numbercase}</Text>
          <Text style={styles.text}>Date: {currentDate}</Text>
        </View>

     
        <View style={styles.section}>
          <Text style={styles.subtitle}>DÉTAILS DU DOSSIER</Text>
          <Text style={styles.text}>Titre: {caseDetails.title}</Text>
          <Text style={styles.text}>Nature juridique: {caseDetails.type}</Text>
         
          <Text style={styles.text}>Statut: {caseDetails.status}</Text>
          <Text style={styles.text}>Date de création: {new Date(caseDetails.createdAt).toLocaleDateString('fr-FR')}</Text>
        </View>

   
        <View style={styles.section}>
          <Text style={styles.subtitle}>INFORMATIONS CLIENT</Text>
          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Text style={styles.text}>Nom complet: </Text>
              <Text style={styles.text}>CIN: </Text>
            </View>
            <View style={styles.halfWidth}>
              <Text style={styles.text}>Téléphone:</Text>
              <Text style={styles.text}>Email: </Text>
            </View>
          </View>
          <Text style={styles.text}>Adresse: </Text>
        </View>

  
        <View style={styles.section}>
          <Text style={styles.subtitle}>CONDITIONS D'ENGAGEMENT</Text>
          <Text style={styles.text}>
            1. Le présent contrat prend effet à compter de la date de signature.
          </Text>
          <Text style={styles.text}>
            2. Toute modification doit faire l'objet d'un avenant signé par les deux parties.
          </Text>
          <Text style={styles.text}>
            3. Les honoraires seront facturés conformément à la convention tarifaire jointe.
          </Text>
        </View>

       
        <View style={styles.footer}>
          <Text>Fait à Paris, le {currentDate}</Text>
          <Text>Signature du client précédée de la mention "Lu et approuvé"</Text>
        </View>
      </Page>
    </Document>
  )
}


export const ContractPreview = ({ caseDetails }: { caseDetails: Case }) => {
  return (
    <div style={{ height: '100vh' }}>
      <PDFViewer width="100%" height="100%">
        <ContractDocument caseDetails={caseDetails} />
      </PDFViewer>
    </div>
  )
}