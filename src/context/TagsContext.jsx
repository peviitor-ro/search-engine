import { createContext, useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  findParamInURL,
  parseParamValues,
  serializeParamValues
} from "../utils/urlManipulation";

const TagsContext = createContext();

function arraysEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return a === b;
  if (a.length !== b.length) return false;
  return a.every((value, idx) => value === b[idx]);
}

export const TagsProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [fields, setFields] = useState({
    orase: [],
    remote: [],
    company: [],
    county: [],
    experienta: []
  });

  // State hooks initialized from URL
  const [q, setQ] = useState(() => findParamInURL("q") || []);
  const [city, setCity] = useState(() => findParamInURL("orase") || []);
  const [remote, setRemote] = useState(() => findParamInURL("remote") || []);
  const [company, setCompany] = useState(() => findParamInURL("company") || []);
  const [county, setCounty] = useState(() => findParamInURL("judete") || []);

  const getCurrentParams = useCallback(() => {
    const rawSearch = location.hash.includes("?")
      ? location.hash.split("?")[1]
      : location.search;
    return new URLSearchParams(rawSearch);
  }, [location.hash, location.search]);

  // Automatically sync state from URL parameters when location changes
  useEffect(() => {
    setQ(findParamInURL("q") || []);
    setCity(findParamInURL("orase") || []);
    setRemote(findParamInURL("remote") || []);
    setCompany(findParamInURL("company") || []);
    setCounty(findParamInURL("judete") || []);
  }, [location.search, location.hash]);

  // Use replace: false only for explicit user actions (like checkboxes)
  const handleCheckBoxChange = (e, type) => {
    const { value, checked } = e.target;
    const params = getCurrentParams();

    const currentValues = parseParamValues(type, params.get(type));
    let updatedValues = [...currentValues];

    if (checked) {
      if (!updatedValues.includes(value)) updatedValues.push(value);
    } else {
      updatedValues = updatedValues.filter((item) => item !== value);
    }
    if (updatedValues.length > 0) {
      params.set(type, serializeParamValues(type, updatedValues));
    } else {
      params.delete(type);
    }
    params.set("page", "1");

    const targetPath = location.pathname.includes("rezultate") ? location.pathname : "/rezultate";
    navigate(`${targetPath}?${params.toString()}`, { replace: false });
  };

  const removeTag = (type, value) => {
    const params = getCurrentParams();
    const currentParam = params.get(type);

    if (!currentParam) return;

    const updatedValues = parseParamValues(type, currentParam)
      .filter((item) => item.trim() !== String(value).trim());

    if (updatedValues.length > 0) {
      params.set(type, serializeParamValues(type, updatedValues));
    } else {
      params.delete(type);
    }
    params.set("page", "1");

    const targetPath = location.pathname.includes("rezultate") ? location.pathname : "/rezultate";
    navigate(`${targetPath}?${params.toString()}`, { replace: false });
  };

  // Context Setters - preserve existing URL params and use replace: true
  const contextSetQ = useCallback((text) => {
    const cleanText = Array.isArray(text)
      ? text.filter(Boolean)
      : text
        ? [text]
        : [];
    setQ((prev) => {
      if (arraysEqual(prev, cleanText)) return prev;

      const params = getCurrentParams();
      if (cleanText.length > 0) {
        params.set("q", cleanText.join(","));
      } else {
        params.delete("q");
      }
      params.set("page", "1");

      const targetPath = location.pathname.includes("rezultate") ? location.pathname : "/rezultate";
      navigate(`${targetPath}?${params.toString()}`, { replace: true });

      return cleanText;
    });
  }, [getCurrentParams, location.pathname, navigate]);

  const contextSetCity = useCallback((text) => {
    const cleanText = Array.isArray(text)
      ? text.filter(Boolean)
      : text
        ? [text]
        : [];
    setCity((prev) => {
      if (arraysEqual(prev, cleanText)) return prev;

      const params = getCurrentParams();
      if (cleanText.length > 0) {
        params.set("orase", serializeParamValues("orase", cleanText));
      } else {
        params.delete("orase");
      }
      params.set("page", "1");

      const targetPath = location.pathname.includes("rezultate") ? location.pathname : "/rezultate";
      navigate(`${targetPath}?${params.toString()}`, { replace: true });

      return cleanText;
    });
  }, [getCurrentParams, location.pathname, navigate]);

  const contextSetCounty = useCallback((text) => {
    const cleanText = Array.isArray(text) ? text.filter(Boolean) : (text ? [text] : []);
    setCounty((prev) => {
      if (arraysEqual(prev, cleanText)) return prev;

      const params = getCurrentParams();
      if (cleanText.length > 0) {
        params.set("judete", serializeParamValues("judete", cleanText));
      } else {
        params.delete("judete");
      }
      params.set("page", "1");

      const targetPath = location.pathname.includes("rezultate") ? location.pathname : "/rezultate";
      navigate(`${targetPath}?${params.toString()}`, { replace: true });

      return cleanText;
    });
  }, [getCurrentParams, location.pathname, navigate]);

  const contextSetCompany = useCallback((text) => {
    const cleanText = Array.isArray(text) ? text.filter(Boolean) : (text ? [text] : []);
    setCompany((prev) => {
      if (arraysEqual(prev, cleanText)) return prev;

      const params = getCurrentParams();
      if (cleanText.length > 0) {
        params.set("company", serializeParamValues("company", cleanText));
      } else {
        params.delete("company");
      }
      params.set("page", "1");

      const targetPath = location.pathname.includes("rezultate") ? location.pathname : "/rezultate";
      navigate(`${targetPath}?${params.toString()}`, { replace: true });

      return cleanText;
    });
  }, [getCurrentParams, location.pathname, navigate]);

  const contextSetRemote = useCallback((text) => {
    const cleanText = Array.isArray(text) ? text.filter(Boolean) : (text ? [text] : []);
    setRemote((prev) => {
      if (arraysEqual(prev, cleanText)) return prev;

      const params = getCurrentParams();
      if (cleanText.length > 0) {
        params.set("remote", serializeParamValues("remote", cleanText));
      } else {
        params.delete("remote");
      }
      params.set("page", "1");

      const targetPath = location.pathname.includes("rezultate") ? location.pathname : "/rezultate";
      navigate(`${targetPath}?${params.toString()}`, { replace: true });

      return cleanText;
    });
  }, [getCurrentParams, location.pathname, navigate]);

  const contextSetField = useCallback((fieldName, value) => {
    const allowedFields = ["orase", "remote", "company", "judete"];
    if (!allowedFields.includes(fieldName) || !value) return;

    const newValue = Array.isArray(value) ? value : [value];
    const params = getCurrentParams();
    params.set(fieldName, serializeParamValues(fieldName, newValue));
    params.set("page", "1");

    const targetPath = location.pathname.includes("rezultate") ? location.pathname : "/rezultate";
    navigate(`${targetPath}?${params.toString()}`, { replace: true });
  }, [getCurrentParams, location.pathname, navigate]);

  useEffect(() => {
    setFields({
      orase: city.filter(Boolean),
      remote: remote.filter(Boolean),
      company: company.filter(Boolean),
      county: county.filter(Boolean),
      experienta: []
    });
  }, [city, remote, company, county]);

  const [deleteAll, setDeleteAll] = useState(false);

  const handleRemoveAllFilters = () => {
    const params = getCurrentParams();
    const qValue = params.get("q");
    const newParams = new URLSearchParams();
    if (qValue) newParams.set("q", qValue);
    newParams.set("page", "1");

    const targetPath = location.pathname.includes("rezultate") ? location.pathname : "/rezultate";
    navigate(`${targetPath}?${newParams.toString()}`, { replace: false });
  };

  useEffect(() => {
    const { orase, remote, company, county, experienta } = fields;
    const allFieldsEmpty =
      orase.length === 0 &&
      remote.length === 0 &&
      company.length === 0 &&
      county.length === 0 &&
      experienta.length === 0;
    setDeleteAll(allFieldsEmpty);
  }, [fields]);

  return (
    <TagsContext.Provider
      value={{
        q,
        city,
        county,
        remote,
        company,
        deleteAll,
        deletAll: deleteAll,
        fields,
        handleRemoveAllFilters,
        handleCheckBoxChange,
        removeTag,
        contextSetQ,
        contextSetCity,
        contextSetField,
        contextSetCounty,
        contextSetCompany,
        contextSetRemote
      }}
    >
      {children}
    </TagsContext.Provider>
  );
};

export default TagsContext;