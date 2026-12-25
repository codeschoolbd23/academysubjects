import BcsBookCover from "./BcsBookCover";
import IslamBookCover from "./IslamBookCover";
import HinduismBookCover from "./HinduismBookCover";
import SociologyBookCover from "./SociologyBookCover";
import FinanceBankingBookCover from "./FinanceBankingBookCover";
import BusinessOrgBookCover from "./BusinessOrgBookCover";
import Bangla1stBookCover from "./Bangla1stBookCover";
import Bangla2ndBookCover from "./Bangla2ndBookCover";
import PhysicsBookCover from "./PhysicsBookCover";
import ChemistryBookCover from "./ChemistryBookCover";
import HigherMathBookCover from "./HigherMathBookCover";
import GeneralMathBookCover from "./GeneralMathBookCover";
import ScienceBookCover from "./ScienceBookCover";
import BiologyBookCover from "./BiologyBookCover";
import BotanyBookCover from "./BotanyBookCover";
import ZoologyBookCover from "./ZoologyBookCover";
import AccountingBookCover from "./AccountingBookCover";
import EconomicsBookCover from "./EconomicsBookCover";
import AgricultureBookCover from "./AgricultureBookCover";
import IctBookCover from "./IctBookCover";
import EnglishBookCover from "./EnglishBookCover";
import DefaultBookCover from "./DefaultBookCover";

export default function BookCoverRenderer(props) {
  const { book } = props;
  if (String(book.key || "").startsWith("bcs_"))
    return <BcsBookCover {...props} />;
  if (book.key === "eng1" || book.key === "eng2")
    return <EnglishBookCover {...props} />;
  if (book.key === "bangla1" || book.key === "bangla")
    return <Bangla1stBookCover {...props} />;
  if (book.key === "bangla2") return <Bangla2ndBookCover {...props} />;
  if (book.key === "physics") return <PhysicsBookCover {...props} />;
  if (book.key === "chemistry") return <ChemistryBookCover {...props} />;
  if (book.key === "math") return <HigherMathBookCover {...props} />;
  if (book.key === "gen_math") return <GeneralMathBookCover {...props} />;
  if (book.key === "science") return <ScienceBookCover {...props} />;
  if (book.key === "biology") return <BiologyBookCover {...props} />;
  if (book.key === "botany") return <BotanyBookCover {...props} />;
  if (book.key === "zoology") return <ZoologyBookCover {...props} />;
  if (book.key === "accounting") return <AccountingBookCover {...props} />;
  if (book.key === "economics") return <EconomicsBookCover {...props} />;
  if (book.key === "agriculture") return <AgricultureBookCover {...props} />;
  if (book.key === "business") return <BusinessOrgBookCover {...props} />;
  if (book.key === "ict") return <IctBookCover {...props} />;
  if (book.key === "finance") return <FinanceBankingBookCover {...props} />;
  if (book.key === "sociology") return <SociologyBookCover {...props} />;
  if (book.key === "islam") return <IslamBookCover {...props} />;
  if (book.key === "hinduism") return <HinduismBookCover {...props} />;
  return <DefaultBookCover {...props} />;
}
